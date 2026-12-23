/// <reference types="vitest/config" />
import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-vercel';
import { defineConfig } from 'vite';

// Paquets exécutés tels quels par Node côté serveur (fichiers .wasm, worker, archive PHPUnit, module natif) :
// ils ne doivent pas être regroupés par Vite. L'adaptateur Vercel trace leurs fichiers pour les déployer.
const external = [
  '@level-up/grader-php',
  '@level-up/grader-python',
  '@level-up/grader-java',
  '@level-up/grader-c',
  '@php-wasm/node',
  '@php-wasm/universal',
  '@vercel/sandbox',
  '@node-rs/argon2',
  '@electric-sql/pglite',
];

// Empreinte SHA-256 de l'attribut style de l'annonceur de navigation de SvelteKit (runtime/components/root.svelte).
// Avec 'unsafe-hashes', seul cet attribut précis est autorisé ; tout autre attribut style reste bloqué.
// Si une mise à jour de SvelteKit le modifie, app.css garde l'annonceur invisible (seul un avertissement apparaîtra).
const ANNOUNCER_STYLE = 'sha256-S8qMpvofolR8Mpjy4kQvEm7m1q8clzU4dfDH0AmvZjo=';

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter({ runtime: 'nodejs24.x', regions: ['fra1'], maxDuration: 120 }),
      csp: {
        mode: 'auto',
        directives: {
          'default-src': ['self'],
          'script-src': ['self'],
          // Le nonce de la page est ajouté à style-src par hooks.server.ts (styles injectés par CodeMirror).
          'style-src': ['self'],
          'style-src-attr': ['unsafe-hashes', ANNOUNCER_STYLE],
          'img-src': ['self', 'data:'],
          'font-src': ['self'],
          'connect-src': ['self'],
          // Application installable : manifeste et service worker servis par l'application elle-même.
          'manifest-src': ['self'],
          'worker-src': ['self'],
          'object-src': ['none'],
          'base-uri': ['self'],
          'form-action': ['self'],
          'frame-ancestors': ['none'],
        },
      },
    }),
  ],
  // Les polices ne sont jamais intégrées en data: (Vite le fait sous 4 Ko) : la CSP n'autorise que font-src 'self'.
  build: { assetsInlineLimit: (file: string) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined) },
  // PGlite (développement, tests) n'est pas embarqué dans les fonctions Vercel (≈ 17 Mo) : la branche qui le
  // charge disparaît à la construction quand VERCEL=1 (variable fournie par Vercel pendant le build).
  define: { __LEVEL_UP_PGLITE__: JSON.stringify(process.env.VERCEL !== '1') },
  ssr: { external },
  optimizeDeps: { exclude: external },
  test: { include: ['src/**/*.test.ts'], testTimeout: 30_000 },
});
