// Scanner Node: procura portas de camera na rede local.
const net = require('net');
const base = process.argv[2] || '192.168.1.';
const portas = [34567, 554, 8899, 80];
let pendentes = 0;
for (let i = 1; i < 255; i++) for (const porta of portas) {
  pendentes++;
  const s = net.connect({host: base + i, port: porta, timeout: 350});
  s.on('connect', () => { console.log(`${base}${i}:${porta}`); s.destroy(); });
  s.on('error', () => {}); s.on('timeout', () => s.destroy());
  s.on('close', () => { if (--pendentes === 0) process.exit(0); });
}
