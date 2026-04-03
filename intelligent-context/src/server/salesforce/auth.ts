/**
 * Salesforce authentication configuration and validation
 */

import { SalesforceConfig } from './types';

export function getSalesforceConfig(): SalesforceConfig {
  return {
    loginUrl: process.env.SF_LOGIN_URL || 'https://login.salesforce.com',
    clientId: process.env.SF_CLIENT_ID || '',
    clientSecret: process.env.SF_CLIENT_SECRET || '',
    username: process.env.SF_USERNAME || '',
    password: process.env.SF_PASSWORD || '',
    securityToken: process.env.SF_SECURITY_TOKEN,
  };
}

export function validateConfig(config: SalesforceConfig): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!config.clientId) {
    errors.push('SF_CLIENT_ID is required');
  }

  if (!config.clientSecret) {
    errors.push('SF_CLIENT_SECRET is required');
  }

  if (!config.username) {
    errors.push('SF_USERNAME is required');
  }

  if (!config.password) {
    errors.push('SF_PASSWORD is required');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function getFullPassword(password: string, securityToken?: string): string {
  if (securityToken) {
    return `${password}${securityToken}`;
  }
  return password;
}
