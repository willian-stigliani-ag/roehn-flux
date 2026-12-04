import path from 'path';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const excludeAdminInBuildPlugin = (): Plugin => ({
  name: 'exclude-admin-in-build',
  apply: 'build',
  resolveId(source: string) {
    if (
      source === './components/BackofficeView' ||
      source.endsWith('/BackofficeView') ||
      source.endsWith('/BackofficeView.tsx')
    ) {
      return '\0virtual:empty-admin';
    }
    return null;
  },
  load(id: string) {
    if (id === '\0virtual:empty-admin') {
      return 'export const BackofficeView = () => null;';
    }
    return null;
  },
});

export default defineConfig(({ command, mode }) => {
    const env = loadEnv(mode, '.', '');
    const isAdminEnabled = command === 'serve';

    return {
      base: './',
      server: {
        port: 3000,
        host: '0.0.0.0',
        allowedHosts: true,
      },
      preview: {
        port: 3000,
        host: '0.0.0.0',
        allowedHosts: true,
      },
      plugins: [react(), excludeAdminInBuildPlugin()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        '__ADMIN_ENABLED__': JSON.stringify(isAdminEnabled),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
