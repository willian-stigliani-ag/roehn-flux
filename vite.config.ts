import fs from 'fs';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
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

const catalogJsonApiPlugin = (): Plugin => {
  const catalogFilePath = path.resolve(__dirname, 'data', 'catalog.json');
  const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB

  return {
    name: 'catalog-json-api',
    apply: 'serve',
    handleHotUpdate(ctx) {
      if (path.resolve(ctx.file) === catalogFilePath) {
        for (const mod of ctx.modules) {
          ctx.server.moduleGraph.invalidateModule(mod);
        }
        return [];
      }
    },
    configureServer(server) {
      server.middlewares.use('/__admin/catalog', (req, res, next) => {
        if (req.method === 'GET') {
          try {
            const raw = fs.readFileSync(catalogFilePath, 'utf-8');
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(raw);
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Falha ao ler data/catalog.json.' }));
          }
          return;
        }

        if (req.method === 'POST') {
          let size = 0;
          const chunks: Buffer[] = [];
          let aborted = false;

          req.on('data', (chunk: Buffer) => {
            size += chunk.length;
            if (size > MAX_BODY_BYTES) {
              aborted = true;
              res.statusCode = 413;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ error: 'Payload excede o limite permitido.' }));
              req.destroy();
              return;
            }
            chunks.push(chunk);
          });

          req.on('end', () => {
            if (aborted) return;
            try {
              const bodyStr = Buffer.concat(chunks).toString('utf-8');
              const parsed = JSON.parse(bodyStr);

              if (!Array.isArray(parsed)) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.end(JSON.stringify({ error: 'O catálogo deve ser um array JSON de produtos.' }));
                return;
              }

              const isValid = parsed.every(
                (item) =>
                  item !== null &&
                  typeof item === 'object' &&
                  typeof item.id === 'number' &&
                  Number.isFinite(item.id) &&
                  typeof item.model === 'string' &&
                  item.model.trim().length > 0 &&
                  typeof item.category === 'string'
              );

              if (!isValid) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.end(JSON.stringify({ error: 'Estrutura inválida em um ou mais produtos do catálogo.' }));
                return;
              }

              fs.writeFileSync(catalogFilePath, JSON.stringify(parsed, null, 2) + '\n', 'utf-8');

              // Invalidate module graph entry so reloads reflect updated JSON immediately
              const mods = server.moduleGraph.getModulesByFile(catalogFilePath);
              if (mods) {
                for (const mod of mods) {
                  server.moduleGraph.invalidateModule(mod);
                }
              }

              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ ok: true, count: parsed.length }));
            } catch {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ error: 'JSON inválido ao salvar data/catalog.json.' }));
            }
          });
          return;
        }

        next();
      });
    },
  };
};

export default defineConfig(({ command }) => {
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
      plugins: [react(), excludeAdminInBuildPlugin(), catalogJsonApiPlugin()],
      define: {
        '__ADMIN_ENABLED__': JSON.stringify(isAdminEnabled),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
