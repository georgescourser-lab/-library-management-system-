import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const apiRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const databaseUrl = 'file:./capstone-e2e.db';
const databasePath = resolve(apiRoot, 'prisma', 'capstone-e2e.db');
const jwtSecret = 'capstone-e2e-secret-with-more-than-32-characters';
const baseEnvironment = {
  ...process.env,
  DATABASE_URL: databaseUrl,
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: '3600',
  CORS_ORIGIN: 'http://localhost:5173',
};

function run(command, environment = baseEnvironment) {
  const result = spawnSync(command, {
    cwd: apiRoot,
    env: environment,
    shell: true,
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} failed with status ${result.status}.`);
  }
}

async function getAvailablePort() {
  const server = createServer();
  await new Promise((resolvePromise, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolvePromise);
  });
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Could not allocate a port for the e2e server.');
  }
  const { port } = address;
  await new Promise((resolvePromise, reject) => {
    server.close((error) => (error ? reject(error) : resolvePromise()));
  });
  return port;
}

async function waitForServer(server, url) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`The e2e API exited early with code ${server.exitCode}.`);
    }
    try {
      const response = await fetch(`${url}/bookings/spaces`);
      if (response.ok) return;
    } catch {
      await new Promise((resolvePromise) => setTimeout(resolvePromise, 200));
    }
  }
  throw new Error('The e2e API did not become ready within 30 seconds.');
}

let apiProcess;
try {
  for (const suffix of ['', '-journal', '-shm', '-wal']) {
    const path = `${databasePath}${suffix}`;
    if (existsSync(path)) rmSync(path);
  }

  run('npm run db:deploy');
  run('npm run build');

  const port = await getAvailablePort();
  const apiUrl = `http://127.0.0.1:${port}`;
  const testEnvironment = {
    ...baseEnvironment,
    PORT: String(port),
    E2E_API_URL: apiUrl,
  };
  apiProcess = spawn(
    process.execPath,
    [resolve(apiRoot, 'dist', 'main.js')],
    { cwd: apiRoot, env: testEnvironment, stdio: 'inherit' },
  );
  await waitForServer(apiProcess, apiUrl);

  run(
    `"${process.execPath}" "${resolve(apiRoot, 'node_modules', 'vitest', 'vitest.mjs')}" run test/e2e/bookings.e2e.spec.ts`,
    testEnvironment,
  );
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  if (apiProcess && apiProcess.exitCode === null) {
    apiProcess.kill();
    await new Promise((resolvePromise) => apiProcess.once('exit', resolvePromise));
  }
  for (const suffix of ['', '-journal', '-shm', '-wal']) {
    const path = `${databasePath}${suffix}`;
    if (existsSync(path)) rmSync(path);
  }
}
