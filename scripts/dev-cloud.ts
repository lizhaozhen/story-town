/** `npm run dev:cloud`: the game on port 5181 with a throw-away imitation of Supabase on port 5182. */
import { createServer } from 'node:http';
import { createServer as vite } from 'vite';
import { FAKE_KEY, fakeSupabase } from '../tests/fake-supabase.ts';

const url = 'http://localhost:5182';
const fake = await fakeSupabase(url);
createServer(async (req, res) => {
  const parts: Buffer[] = [];
  for await (const p of req) parts.push(p as Buffer);
  const body = Buffer.concat(parts);
  const answer = await fake.serve(new Request(url + req.url, { method: req.method, headers: req.headers as Record<string, string>, body: body.length ? body : undefined }));
  res.writeHead(answer.status, Object.fromEntries(answer.headers)).end(Buffer.from(await answer.arrayBuffer()));
}).listen(5182, 'localhost');

process.env.VITE_CLOUD_URL = url;
process.env.VITE_CLOUD_KEY = FAKE_KEY;
const server = await vite({ server: { port: 5181, strictPort: true } });
await server.listen();
console.log('Game: http://localhost:5181  (imitation cloud, everything is lost when this stops)');
