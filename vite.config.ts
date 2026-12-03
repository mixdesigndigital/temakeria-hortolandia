import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  // Caminhos relativos: o site funciona aberto direto do disco (dois cliques no
  // out/index.html) e em qualquer pasta de hospedagem.
  base: './',
  // JS, CSS e fontes vão para dentro do index.html — navegadores bloqueiam
  // scripts separados quando a página é aberta como arquivo (file://).
  plugins: [react(), viteSingleFile()],
  build: {
    target: 'es2022',
    // Versão final do site (arquivos estáticos para publicar ou abrir no navegador).
    outDir: 'out',
    emptyOutDir: true,
  },
  // Permite abrir o preview por um link temporario (tunel) durante testes.
  preview: { allowedHosts: true },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
