/**
 * Salesforce API client using jsforce
 */

import * as jsforce from 'jsforce';
import { getSalesforceConfig, validateConfig, getFullPassword } from './auth';
import { SalesforceConfig, SalesforceError, CDPApiResponse } from './types';

let clientInstance: SalesforceClient | null = null;

export class SalesforceClient {
  private connection: jsforce.Connection | null = null;
  private config: SalesforceConfig;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 3;
  private lastTokenRefresh: number = 0;
  private tokenRefreshInterval: number = 30 * 60 * 1000; // 30 minutes

  constructor(config: SalesforceConfig) {
    this.config = config;
  }

  async initialize(): Promise<void> {
    const validation = validateConfig(this.config);
    if (!validation.valid) {
      throw new Error(`Salesforce configuration invalid: ${validation.errors.join(', ')}`);
    }

    await this.connect();
  }

  private async connect(): Promise<void> {
    try {
      const conn = new jsforce.Connection({
        loginUrl: this.config.loginUrl,
        clientId: this.config.clientId,
        clientSecret: this.config.clientSecret,
      });

      const fullPassword = getFullPassword(this.config.password, this.config.securityToken);

      await new Promise<void>((resolve, reject) => {
        conn.login(this.config.username, fullPassword, (err) => {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        });
      });

      this.connection = conn;
      this.reconnectAttempts = 0;
      this.lastTokenRefresh = Date.now();
    } catch (error) {
      this.reconnectAttempts++;
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        const delay = Math.pow(2, this.reconnectAttempts) * 1000;
        console.warn(
          `Salesforce connection failed, retrying in ${delay}ms...`,
          error instanceof Error ? error.message : error
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        await this.connect();
      } else {
        const sfError: SalesforceError = new Error(
          `Failed to connect to Salesforce: ${error instanceof Error ? error.message : String(error)}`
        );
        sfError.statusCode = 401;
        throw sfError;
      }
    }
  }

  getConnection(): jsforce.Connection {
    if (!this.connection) {
      throw new Error('Salesforce client not initialized. Call initialize() first.');
    }

    return this.connection;
  }

  async ensureConnected(): Promise<void> {
    const now = Date.now();
    if (now - this.lastTokenRefresh > this.tokenRefreshInterval) {
      try {
        // Refresh the token by making a simple request
        if (this.connection) {
          await this.request('GET', '/services/data');
          this.lastTokenRefresh = now;
        }
      } catch (error) {
        console.warn('Token refresh failed, reconnecting...', error);
        this.connection = null;
        await this.connect();
      }
    }
  }

  async request<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
    path: string,
    body?: unknown
  ): Promise<CDPApiResponse<T>> {
    await this.ensureConnected();
    const conn = this.getConnection();

    return new Promise((resolve, reject) => {
      const options: jsforce.RequestOptions = {
        method,
        url: conn.instanceUrl + path,
        headers: {
          Authorization: `Bearer ${conn.accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      };

      if (body && (method === 'POST' || method === 'PATCH' || method === 'PUT')) {
        options.body = typeof body === 'string' ? body : JSON.stringify(body);
      }

      conn.request(options, (err, resp) => {
        if (err) {
          const sfError: SalesforceError = new Error(
            err instanceof Error ? err.message : String(err)
          );
          sfError.statusCode = err instanceof Error && 'statusCode' in err ? (err as any).statusCode : 500;
          sfError.response = err instanceof Error && 'response' in err ? (err as any).response : undefined;
          reject(sfError);
        } else {
          const response: CDPApiResponse<T> = {
            statusCode: 200,
            body: typeof resp === 'string' ? JSON.parse(resp) : resp,
            headers: {},
          };
          resolve(response);
        }
      });
    });
  }

  async requestBulk<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
    paths: string[],
    body?: unknown
  ): Promise<CDPApiResponse<T>[]> {
    return Promise.all(
      paths.map((path) =>
        this.request<T>(method, path, body).catch((err) => ({
          statusCode: err.statusCode || 500,
          errorMsg: err.message,
        } as CDPApiResponse<T>))
      )
    );
  }

  isConnected(): boolean {
    return this.connection != null;
  }

  disconnect(): void {
    if (this.connection) {
      this.connection.logout((err) => {
        if (err) {
          console.error('Error logging out of Salesforce:', err);
        }
      });
      this.connection = null;
    }
  }
}

export async function getSalesforceClient(): Promise<SalesforceClient> {
  if (!clientInstance) {
    const config = getSalesforceConfig();
    clientInstance = new SalesforceClient(config);
    await clientInstance.initialize();
  }
  return clientInstance;
}

export function releaseSalesforceClient(): void {
  if (clientInstance) {
    clientInstance.disconnect();
    clientInstance = null;
  }
}
