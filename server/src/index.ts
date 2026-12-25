import 'dotenv/config';
import os from 'node:os';
import { createApp } from './app';

const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || '0.0.0.0';

const app = createApp();

app.listen(PORT, HOST, () => {
  console.log(`\n⚡ Evolve Server running at:`);
  console.log(`   Local:   http://localhost:${PORT}`);
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const net of list ?? []) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`   LAN APK: http://${net.address}:${PORT}`);
      }
    }
  }
  console.log(`   Swagger: http://localhost:${PORT}/api/docs-ui\n`);
});
