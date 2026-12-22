import type { NextApiRequest, NextApiResponse } from 'next';
import app from '../../routes/api.route';

export const config = { api: { bodyParser: false, externalResolver: true } };
export default function api(req: NextApiRequest, res: NextApiResponse) {
  return app(req, res);
}
