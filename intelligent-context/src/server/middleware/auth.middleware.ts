import { getClient } from '@/server/salesforce/client';
import type { NextApiRequest, NextApiResponse } from 'next';
export interface AuthenticatedRequest extends NextApiRequest {
  user?: { id: string; email: string; role: string; };
  salesforceConnection?: unknown;
}
type ApiHandler<T = unknown> = (req: AuthenticatedRequest, res: NextApiResponse<T>) => Promise<void>;
export function withAuth<T = unknown>(handler: ApiHandler<T>): ApiHandler<T> {
  return async (req: AuthenticatedRequest, res: NextApiResponse<T>) => {
    try {
      const client = getClient();
      const connection = await client.getConnection();
      if (!connection) {
        return res.status(401).json({ error: 'Salesforce connection unavailable', statusCode: 401 } as unknown as T);
      }
      (req as AuthenticatedRequest).salesforceConnection = connection;
      return handler(req, res);
    } catch (error) {
      console.error('Auth middleware error:', error);
      return res.status(401).json({ error: 'Authentication failed', statusCode: 401 } as unknown as T);
    }
  };
}
