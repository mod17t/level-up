# Composants tiers et licences

Le code et le contenu de Level Up sont sous licence [MIT](LICENSE). Ce fichier recense les composants tiers, qui
gardent chacun leur licence. La liste complète des paquets npm de
production : `pnpm licenses list --prod -r`.

| Composant | Version | Licence | Où | Obligations |
|---|---|---|---|---|
| PHPUnit et ses dépendances (sebastian/\*, phar-io/\*, nikic/php-parser, theseer/tokenizer) | 10.5.67 | BSD-3-Clause | `packages/grader-php/assets/phpunit-10.5.phar` | Conserver les mentions de copyright (présentes dans l'archive). Ne pas utiliser les noms des auteurs pour promouvoir le projet. |
| JUnit 5 (`junit-platform-console-standalone`) | 1.13.4 | EPL-2.0 | `packages/grader-java/assets/` | Archive officielle, non modifiée. Conserver la licence et les mentions incluses dans l'archive ; sources : <https://github.com/junit-team/junit-framework>. |
| myclabs/deep-copy | 1.14.0 | MIT | même archive | Conserver la mention de copyright. |
| `@php-wasm/node`, `@php-wasm/node-8-3`, `@php-wasm/universal`, `@php-wasm/util` et apparentés (WordPress Playground) | 3.1.54 | GPL-2.0-or-later | correcteur PHP (fonction Vercel) | Voir ci-dessous. Le dépôt contient un correctif de ce paquet (`patches/@php-wasm__node@3.1.54.patch`). |
| PHP (interpréteur compilé en WebAssembly dans `@php-wasm/node-8-3`) | 8.3 | PHP License 3.01 | même paquet | Conserver la mention ; ne pas appeler un produit dérivé « PHP ». |
| Hanken Grotesk, JetBrains Mono (`@fontsource-variable/*`) | 5.3.0 | SIL OFL 1.1 | polices servies au navigateur | Libre usage et intégration dans une application web ; ne pas vendre les polices seules ; conserver la licence en cas de redistribution des fichiers de police. |
| `@vercel/drives` | 1.0.0 | Apache-2.0 | moteur d'exécution (Vercel Sandbox) | Le dépôt contient un correctif de ce paquet (`patches/@vercel__drives@1.0.0.patch`), sous la même licence. |
| Paquets npm de production restants (CodeMirror, Drizzle ORM, Neon, Vercel Sandbox, argon2, Zod, SimpleWebAuthn, qrcode…) | voir `pnpm-lock.yaml` | MIT, ISC, Apache-2.0 | application | Conserver les mentions en cas de redistribution. |

## GPL et php-wasm

Le correctif `patches/@php-wasm__node@3.1.54.patch` modifie du code sous GPL : il est publié sous **GPL-2.0-or-later**,
comme le paquet d'origine, et non sous MIT. Le paquet lui-même n'est pas dans ce dépôt : pnpm le télécharge depuis npm
à l'installation.

Distribuer une version construite de l'application (archive, image Docker) qui embarque php-wasm oblige à fournir
aussi les sources de l'ensemble, sous une licence compatible avec la GPL. La licence MIT l'est.

## Provenance de l'archive PHPUnit

L'archive est construite par `packages/grader-php/phpunit-src/build-phar.sh` à partir de `composer.lock` (chaque
paquet figé à son commit Git). Son empreinte SHA-256 est dans `assets/phpunit-10.5.phar.sha256`, vérifiée par les
tests ; `build-phar.sh --verify` compare son contenu, fichier par fichier, au code publié.
