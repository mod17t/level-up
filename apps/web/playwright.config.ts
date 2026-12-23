// Suite de bout en bout : l'application construite (vite build), servie par vite preview, sur une base PGlite neuve.
// Aucun service externe : pas de Neon, pas de Vercel Sandbox (le moteur SQL reste « pas encore préparé »).
import { defineConfig, devices } from '@playwright/test';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = Number(process.env.E2E_PORT ?? 4317);
const DB_DIR = join(tmpdir(), `level-up-e2e-${PORT}`);
export const SETUP_TOKEN = 'jeton-de-test-e2e';

// Chromium de `playwright install` (même version que @playwright/test) ; E2E_CHROMIUM pour en imposer un autre.
const executablePath = process.env.E2E_CHROMIUM;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'off',
    locale: 'fr-FR',
    ...devices['Desktop Chrome'],
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    // Base neuve à chaque lancement : le parcours commence par la création du compte.
    command: `rm -rf "${DB_DIR}" && pnpm build && vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/api/health`,
    timeout: 240_000,
    reuseExistingServer: false,
    stdout: 'ignore',
    stderr: 'pipe',
    env: {
      DATABASE_URL: `pglite:${DB_DIR}`,
      SETUP_TOKEN,
      SQL_SANDBOX_SNAPSHOT_ID: '',
      MYSQL57_ADDR: '',
      MYSQL84_ADDR: '',
    },
  },
});
