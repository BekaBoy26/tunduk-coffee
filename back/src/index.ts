import 'dotenv/config';
import app from './app';

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT || 4000);
  app.listen(port, () => console.log(`Tunduk API listening on ${port}`));
}
