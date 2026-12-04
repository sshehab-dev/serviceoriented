import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packages = [
  'services/auth-service',
  'services/inventory-service',
  'services/notifications-service',
  'services/orders-service',
  'services/api-gateway',
  'apps/frontend',
];

for (const pkg of packages) {
  console.log(`\n=== Installing ${pkg} ===`);
  const res = spawnSync('npm', ['install'], {
    cwd: path.join(rootDir, pkg),
    stdio: 'inherit',
    shell: true,
  });
  if (res.status !== 0) {
    console.error(`Failed installing dependencies in ${pkg}`);
    process.exit(res.status || 1);
  }
}

console.log('\nAll packages installed successfully!');
