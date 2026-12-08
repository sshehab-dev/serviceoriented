import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const useMemory = process.argv.includes('--memory');

const sharedEnv = {
  ...process.env,
  JWT_SECRET: process.env.JWT_SECRET || 'novacart_dev_jwt_secret_2026',
  INTERNAL_SERVICE_KEY: process.env.INTERNAL_SERVICE_KEY || 'novacart_internal_key_2026',
  USE_IN_MEMORY_DB: useMemory ? 'true' : process.env.USE_IN_MEMORY_DB || 'false',
  CORS_ORIGINS: process.env.CORS_ORIGINS || 'http://localhost:3100,http://127.0.0.1:3100',
};

const processes = [
  { name: 'auth-service', cwd: 'services/auth-service', cmd: 'npm', args: ['run', 'start:prod'], env: { PORT: '3001' } },
  { name: 'inventory-service', cwd: 'services/inventory-service', cmd: 'npm', args: ['run', 'start:prod'], env: { PORT: '3004' } },
  { name: 'notifications-service', cwd: 'services/notifications-service', cmd: 'npm', args: ['run', 'start:prod'], env: { PORT: '3003' } },
  { name: 'orders-service', cwd: 'services/orders-service', cmd: 'npm', args: ['run', 'start:prod'], env: { PORT: '3002' } },
  { name: 'api-gateway', cwd: 'services/api-gateway', cmd: 'npm', args: ['run', 'start:prod'], env: { PORT: '3000' } },
  { name: 'frontend', cwd: 'apps/frontend', cmd: 'npm', args: ['run', 'start'], env: { PORT: '3100' } },
];

const children = [];

for (const proc of processes) {
  const child = spawn(proc.cmd, proc.args, {
    cwd: path.join(rootDir, proc.cwd),
    env: { ...sharedEnv, ...proc.env },
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stdout.on('data', (chunk) => {
    for (const line of chunk.toString().split('\n')) {
      if (line.trim()) console.log(`[${proc.name}] ${line}`);
    }
  });
  child.stderr.on('data', (chunk) => {
    for (const line of chunk.toString().split('\n')) {
      if (line.trim()) console.error(`[${proc.name}:err] ${line}`);
    }
  });
  children.push(child);
}

const shutdown = () => {
  console.log('\nStopping all SHEHAB STORE services...');
  for (const child of children) {
    child.kill();
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
