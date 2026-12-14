// Load environment variables before any other module reads process.env
import 'dotenv/config';
import app from './src/app.js';
import connectDB from './src/config/db.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Add it to server/.env');
  process.exit(1);
}

const PORT = process.env.PORT || 3001;

await connectDB();

app.listen(PORT, () => {
  console.log(`CareerTrack API listening on http://localhost:${PORT}`);
});
