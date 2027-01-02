import { execSync } from 'node:child_process';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function resolveGitSha() {
  try {
    return execSync('git rev-parse --short HEAD', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return 'dev';
  }
}

export default defineConfig({
  base: '/ipl-tic-tac-toe/',
  plugins: [react(), tailwindcss()],
  define: {
    __APP_GIT_SHA__: JSON.stringify(resolveGitSha()),
  },
});
