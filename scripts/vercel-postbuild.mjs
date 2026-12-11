// Vercel serves index.html at "/" before it applies rewrites, so the landing
// page never showed. This step moves the app shell to app.html and puts the
// landing page at index.html, so "/" is the landing page and "/app" is the app.
import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');
const index = path.join(dist, 'index.html');
const app = path.join(dist, 'app.html');
const landing = path.join(dist, 'landing.html');

if (!fs.existsSync(landing)) {
  throw new Error('dist/landing.html is missing. Check that public/landing.html exists.');
}

if (fs.existsSync(index)) fs.renameSync(index, app);
fs.copyFileSync(landing, index);

console.log('vercel: "/" serves landing.html, the app shell is app.html');
