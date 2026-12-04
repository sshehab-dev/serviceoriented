import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmpMongoDir = path.join(rootDir, '.tmp-mongo');

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection(port, '127.0.0.1');
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('error', () => resolve(false));
  });
}

function findLocalMongod() {
  const candidates = [
    'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe',
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function killTree(pid) {
  if (!pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /pid ${pid} /T /F`, { stdio: 'ignore' });
    } else {
      process.kill(-pid, 'SIGTERM');
    }
  } catch {
    // ignore
  }
}

async function main() {
  let mongodProc = null;
  let useMemory = false;

  const mongoAlreadyUp = await isPortOpen(27017);
  if (!mongoAlreadyUp) {
    const mongodPath = findLocalMongod();
    if (mongodPath) {
      fs.mkdirSync(tmpMongoDir, { recursive: true });
      console.log(`Starting local MongoDB (${mongodPath}) on port 27017...`);
      mongodProc = spawn(mongodPath, ['--dbpath', tmpMongoDir, '--port', '27017'], {
        stdio: 'ignore',
      });
      for (let i = 0; i < 30; i++) {
        if (await isPortOpen(27017)) break;
        await new Promise((r) => setTimeout(r, 500));
      }
    } else {
      useMemory = true;
    }
  }

  const startArgs = useMemory
    ? ['scripts/start-all.mjs', '--memory']
    : ['scripts/start-all.mjs'];

  const stack = spawn('node', startArgs, {
    cwd: rootDir,
    stdio: 'inherit',
  });

  const cleanup = () => {
    killTree(stack.pid);
    if (mongodProc) killTree(mongodProc.pid);
    try {
      fs.rmSync(tmpMongoDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  };

  const verifier = spawn('node', ['scripts/verify-e2e.mjs'], {
    cwd: rootDir,
    stdio: 'inherit',
  });

  verifier.on('exit', (code) => {
    cleanup();
    process.exit(code ?? 1);
  });

  process.on('SIGINT', () => {
    cleanup();
    process.exit(1);
  });
}

main();
