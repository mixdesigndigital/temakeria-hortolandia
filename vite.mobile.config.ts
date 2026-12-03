import { defineConfig, mergeConfig } from 'vitest/config';
import fs from 'node:fs';
import base from './vite.config.ts';

/**
 * Servidor de teste no celular (mesma rede Wi-Fi), em HTTPS — a câmera/AR exige
 * conexão segura. Uso: `npm run dev:mobile`. O certificado é de teste (auto-assinado).
 */
export default mergeConfig(
  base,
  defineConfig({
    server: {
      host: true,
      port: 5443,
      strictPort: true,
      https: { pfx: fs.readFileSync('.certs/dev.pfx'), passphrase: 'dev' },
    },
  }),
);
