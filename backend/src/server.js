import { app } from './app.js';
import { connectDb } from './config/db.js';

const port = Number(process.env.PORT) || 3000;

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
  process.exit(1);
}

await connectDb();
console.log('MongoDB connected');

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
