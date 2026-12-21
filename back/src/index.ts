<<<<<<< HEAD
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

=======
import 'dotenv/config';
>>>>>>> 68962a2e318dd2d50483616898f960a68bed6da1
import app from './app';

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT || 4000);
  app.listen(port, () => console.log(`Tunduk API listening on ${port}`));
}
