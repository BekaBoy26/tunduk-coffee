import type { NextApiRequest, NextApiResponse } from 'next';
import type { Request, Response } from 'express';
import app from '../../server/app';

export const config = { api: { bodyParser: false, externalResolver: true } };
export default function api(req: NextApiRequest, res: NextApiResponse) {
  return app(req as unknown as Request, res as unknown as Response, () => undefined);
}
