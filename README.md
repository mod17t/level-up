# Level Up

Plateforme d'apprentissage de la programmation, du PHP du quotidien (legacy et moderne) jusqu'à l'informatique
fondamentale : algorithmique, SQL, conception, systèmes, et une vraie maîtrise de l'IA. Chaque exercice est corrigé
automatiquement, en PHP, Python, Java, C, assembleur et SQL.

> Tous les exercices, le code et les données sont **fictifs**.

## Objectif

Arriver au niveau 5, « crack », défini de façon mesurable dans le
[référentiel de compétences](docs/referentiel-competences.md).

## Avancement

| Phase               | Livrable                                                                                  | État                                                                                                                                                                                                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Recherche        | [docs/phase-1-recherche.md](docs/phase-1-recherche.md)                                    | Validée                                                                                                                                                                                                                                                                         |
| 2. Conception UML   | [docs/phase-2-uml.md](docs/phase-2-uml.md)                                                | Validée                                                                                                                                                                                                                                                                         |
| 3. Design UX/UI     | [docs/phase-3-ux-ui.md](docs/phase-3-ux-ui.md) · [prototype](design/prototype/index.html) | Validée                                                                                                                                                                                                                                                                         |
| 4. Choix techniques | [docs/phase-4-choix-techniques.md](docs/phase-4-choix-techniques.md)                      | Validée                                                                                                                                                                                                                                                                         |
| 5. Développement    | Ce dépôt                                                                                  | 5.1 à 5.5 en ligne : parcours (saisons 1 à 20 sur 37, un cours avant chaque étape), maîtrise, révision espacée, application installable, Gym algo, SQL du jour, épreuves de passage des niveaux 2, 3 et 4, Atelier IA (parties A et B), double authentification et clés d'accès |

## Organisation du dépôt

```
apps/web/              Application SvelteKit 3 (interface + serveur), déployée sur Vercel
  src/lib/server/      Modules : identity, catalog, learning, progress, grading, sql-engine (+ db, context)
  src/service-worker/  Service worker (application installable, page hors ligne)
  drizzle/             Migrations PostgreSQL
packages/grader-php/   Correction PHP : PHPUnit 10 dans PHP 8.3 compilé en WebAssembly
packages/grader-python/ Correction Python : unittest dans CPython 3.12 compilé en WebAssembly (WASI, en mémoire)
packages/grader-java/  Correction Java : JUnit 5 dans une JVM 21 isolée (sandbox Vercel de l'apprenant, JVM locale en développement)
packages/grader-c/     Correction C et assembleur x86-64 : gcc, ASan, UBSan, un processus par test (sandbox Vercel, gcc local en développement)
packages/grader-sql/   Correction SQL : vrais MySQL 5.7 et 8.4 (Vercel Sandbox, ou MySQL local)
packages/content/      Schémas, chargement, compilation et vérification du contenu
content/               Le contenu pédagogique (un dossier par exercice)
docs/                  Livrables des phases et décisions
design/                Prototype et captures des maquettes
```

## Pédagogie du parcours

Chaque saison annonce ses objectifs et ses prérequis ; la page de saison indique la prochaine action conseillée.
Chaque étape suit le même cycle :

1. **Le cours** (page `/parcours/<saison>/<étape>`) : objectifs, ticket, cours de quelques minutes, questions
   « Vérifie-toi » à réponse repliée. Ouvrir pour la première fois un challenge d'une étape dont le cours n'est pas
   lu renvoie d'abord vers ce cours ; « J'ai lu le cours » l'enregistre (table `lesson_reads`) et compte les
   notions de l'étape comme découvertes. Tant que le cours n'est pas lu, un « Rappel express » ouvre la page :
   deux questions « Vérifie-toi » d'étapes déjà lues (la dernière, et une plus ancienne), qui changent chaque jour.
2. **Les challenges**, dans un ordre de paliers imposé par le chargeur : exemple commenté, pratique guidée
   (complétion), pratique libre, ticket. Chacun commence par un encadré « À savoir pour ce challenge » qui rappelle
   le cours sans donner la démarche ni la réponse (le contrôle de fuites le vérifie aussi).
3. **À retenir** : le bilan de l'étape, affiché une fois ses challenges réussis.

Ensuite viennent les révisions espacées, le moment Claude (saison acquise sans IA) et l'épreuve de passage.

| Saison                              | Application | Étapes                                                                                                                                                                                                         |
| ----------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 · Premiers pas                    | Arène       | lire un ticket, Git et Docker Compose, PHP 8.3 moderne, lire du code, premier test PHPUnit                                                                                                                     |
| 2 · Les données                     | FlottO      | le parc de véhicules, les valeurs absentes, qui conduit quoi, le rapport des amendes, les requêtes préparées                                                                                                   |
| 3 · Les fondations mathématiques    | Arène       | les nombres et les opérations, fractions, proportions et pourcentages, puissances et racines, les logarithmes, équations et inégalités, les fonctions et leur croissance, sommes et suites                     |
| 4 · Algorithmes                     | Vigie       | le coût d'un algorithme, deux pointeurs, compter avec un tableau associatif, la recherche binaire, les règles qui se chevauchent, prouver qu'un algorithme est juste, les sommes cumulées                      |
| 5 · Le legacy                       | FlottO      | un vieux contrôleur, les tests de caractérisation, refactorer sans casser, le ticket du TCO                                                                                                                    |
| 6 · Objets et conception            | Scène       | une classe qui protège ses règles, interfaces et polymorphisme, les erreurs, composer plutôt qu'hériter, SOLID par l'exemple, injecter les dépendances                                                         |
| 7 · PHP en profondeur               | FlottO      | typage strict et PHPStan, enums et objets immuables, générateurs et itérateurs, la SPL, composer et les standards PSR, ce que fait le moteur PHP                                                               |
| 8 · Structures de données           | Vigie       | la pile, la file, la liste chaînée, l'arbre binaire de recherche, le tas et la file de priorité, une table de hachage maison                                                                                   |
| 9 · Déboguer méthodiquement         | Arène       | lire un message d'erreur, reproduire le bug, isoler par dichotomie, tracer l'état, les bugs classiques, le correctif et son test                                                                               |
| 10 · Le Web, les API et la sécurité | Scène       | HTTP en détail, concevoir une API, mots de passe et sessions, jetons et OAuth2, les failles du Web, modéliser les menaces                                                                                      |
| 11 · Bases de données en profondeur | FlottO      | les index, lire un EXPLAIN, les transactions, l'isolation, les fonctions de fenêtrage, modéliser                                                                                                               |
| 12 · Du commit à la production      | FlottO      | le terminal efficace, les conteneurs de l'intérieur, composer des services, le pipeline d'intégration continue, déployer, observer ses applications                                                            |
| 13 · Python, ta deuxième langue     | Volta       | de PHP à Python, listes, dictionnaires et compréhensions, fonctions, closures et décorateurs, classes et dataclasses, itérateurs et générateurs, tester et typer                                               |
| 14 · Mathématiques discrètes        | Volta       | logique et démonstrations, la récurrence, ensembles, relations et fonctions, le dénombrement, l'arithmétique modulaire, la théorie des graphes, les probabilités discrètes                                     |
| 15 · Récursion et graphes           | Volta       | la récursion, diviser pour régner, le backtracking, le parcours en largeur, le parcours en profondeur, le tri topologique, Dijkstra, union-find                                                                |
| 16 · Programmation dynamique        | Volta       | mémoïser, tabuler, le sac à dos, les sous-séquences, la distance d'édition, glouton ou dynamique                                                                                                               |
| 17 · Algorithmique avancée          | Volta       | l'analyse amortie, les arbres de segments, les tries et les chaînes, les graphes avancés, manipuler les bits, les problèmes difficiles, les algorithmes probabilistes                                          |
| 18 · Java, ta troisième langue      | Silice      | de PHP à Java, classes, records et interfaces, collections et génériques, exceptions, ressources et Optional, lambdas et streams, tester avec JUnit et livrer                                                  |
| 19 · Abstraction et types           | Silice      | spécifier un contrat, invariant de représentation et fonction d'abstraction, les valeurs immuables, les fonctions d'ordre supérieur, les types algébriques, tester par propriétés, les structures persistantes |
| 20 · La machine                     | Silice      | des portes logiques au processeur, bits et entiers, les flottants, pointeurs et tableaux en C, pile et tas en C, l'assembleur, les caches du processeur, du source au binaire                                  |

Les saisons 21 à 37 sont décrites dans la feuille de route (`content/tracks/main/roadmap.yaml`, `docs/parcours-elite.md`).

## Maîtrise et révision

- **Maîtrise d'une notion** (`modules/progress/mastery.ts`), rejouée sur l'historique : non vue → découverte (fiche
  lue, exercice ouvert) → pratiquée (succès guidé ou avec aide) → acquise (succès sans aide en palier libre ou
  ticket, ou révision réussie) → ancrée (révision réussie au moins 7 jours après l'acquisition). Un échec en
  révision fait redescendre d'un cran.
- **Révision espacée** (`modules/progress/review.ts`, [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)) :
  une carte par notion, créée au premier succès. Une révision est un exercice de la notion à refaire de mémoire,
  autre que la dernière fois si possible, et toujours pris dans une étape déjà atteinte (cours lu ou challenge
  ouvert) : jamais un challenge d'une saison à venir ; la notion n'est révélée qu'après la réponse. La note FSRS est déduite de
  la première soumission (échec, réussite, réussite rapide), jamais auto-attribuée.
- **Aujourd'hui** propose la révision du jour, puis l'exercice suivant du parcours. **Compétences** montre la carte
  des notions et les conditions de l'épreuve du niveau suivant.
- **Gym algo** : problèmes d'entretien hors parcours, en PHP, Python et Java, classés par difficulté. Chacun cache un
  motif classique (pile monotone, fenêtre glissante, tas, parcours en largeur, tri topologique, programmation
  dynamique, backtracking, union-find…), révélé seulement avec la solution, après réussite. Un chrono indicatif et la
  méthode d'entretien accompagnent chaque problème ; ceux dont le langage ou les notions viennent plus tard dans le
  parcours indiquent la saison à partir de laquelle les aborder.
- **SQL du jour** : une requête courte par jour (même exercice toute la journée, heure de Paris ; `views/daily.ts`),
  les autres restant ouvertes pour rattraper un jour manqué.

## Épreuves de passage

Chaque niveau s'obtient par une épreuve (`modules/exams/service.ts`, pages `/epreuves`) :

- **niveau 2**, en 2 heures : 1 ticket guidé, 6 requêtes SQL, 3 problèmes d'algorithmique faciles, 1 lecture de
  code legacy ;
- **niveau 3**, en 3 heures : 1 ticket complet, 2 problèmes d'algorithmique moyens, 1 refactoring sous tests (des
  tests cachés comparent le nouveau code à l'ancien et vérifient que l'ancienne fonction délègue), 1 bug à corriger,
  1 jeu de tests à écrire (ils doivent attraper chaque version boguée du code).
- **niveau 4**, en 4 heures : 2 tickets sur deux applications (PHP ou Python), 1 optimisation SQL (plan
  d'exécution ou N+1, avec comptage des appels), 2 problèmes d'algorithmique en Python, 1 incident à diagnostiquer,
  1 revue de merge request, 1 conception d'API ou de module. Les questionnaires ne disent pas quelle réponse est
  juste avant la fin de l'épreuve.

- **Ouverture** : contenu du niveau précédent terminé et toutes ses notions au moins acquises.
- **Sans IA, chronométrée par le serveur** : le délai est fixé au démarrage et vaut même page fermée. Une
  vérification arrivée après l'heure limite (plus une minute de marge réseau) est refusée ; une tentative expirée se
  clôt d'elle-même, datée de l'heure limite. Une seule tentative en cours, garanti par un index unique partiel.
- **Notation** : chaque sujet compte autant ; sa note est la part de ses vérifications réussies (tests cachés
  compris) à sa dernière vérification. Réussite à 80 % de moyenne. Pendant l'épreuve, seules les vérifications
  visibles sont détaillées ; les cachées sont comptées, pas montrées.
- **Sujets réservés** (R10) : `content/epreuves/niveau-N/sujets/<section>/`, hors de `listExercises()` : aucune page
  d'exercice, aucune révision, aucune solution publiée, même après l'épreuve. Le contenu doit en prévoir au moins deux
  fois le nombre tiré par section.
- **Nouvelle tentative** (R9) : 7 jours après un échec, sur des sujets jamais tirés.
- **Niveau acquis** (R11) : table `learner_levels`, jamais vidée ; Compétences affiche le niveau obtenu.

## Atelier IA

Le parcours loisir : projets 1 à 11, partie A « Claude à 200 % » ; projets 12 à 21, partie B « Construire avec
l'IA » (modèles locaux, evals, RAG, agent maison, sécurité, fine-tuning). Ni note, ni maîtrise, ni révision. Le
projet 11 est le seul qui demande une clé d'API, celle de l'apprenant, utilisée sur sa machine : Level Up n'appelle
aucune API d'IA. Chaque projet
distingue le **geste** (l'outil du moment, avec sa date de vérification) de **ce qui reste**.

- **Vérificateurs sans IA** (`packages/content/src/atelier-check.ts`) : les fichiers collés (CLAUDE.md,
  settings.json, SKILL.md, sous-agent, hook, script `claude -p`, .mcp.json, plugin.json) sont relus, jamais
  exécutés : structure, champs obligatoires, secrets en clair, taille. Des **simulations** rejouent des appels
  d'outils contre les règles de permission (`deny` > `ask` > `allow`) et des événements contre les `matcher` des
  hooks. Un champ inconnu donne un avertissement, jamais un échec : les outils évoluent vite.
- **Vérificateurs de la partie B** (`packages/content/src/atelier-check-b.ts`), toujours sans IA : Modelfile
  (base, quantification, bornes des paramètres), banc d'essai (20 tâches, 3 modèles, critères automatiques
  majoritaires), évaluation de la recherche (rappel@k et MRR calculés depuis les résultats de l'apprenant),
  schémas d'outils d'agent (appels simulés validés contre les schémas : chemin hors du dossier, paramètre inventé),
  batterie d'attaques (injection directe et indirecte, exfiltration), jeu d'entraînement JSONL (format chat,
  doublons, adresses e-mail et numéros de téléphone réels refusés).
- **Checklist de démonstration** : ce qu'aucun vérificateur ne voit, coché par l'apprenant.
- **Galerie** : les projets terminés, avec les notes de l'apprenant.
- Chaque fichier vérifié a un exemple de référence (`content/atelier/pNN-slug/examples/`) qui doit passer ses
  vérificateurs : `content:check` échoue sinon.

## Sécurité du compte

Réglages › Sécurité (`/reglages/securite`) :

- **Double authentification (TOTP, RFC 6238)**, implémentée avec `node:crypto` (`modules/identity/totp.ts`, testée
  sur les vecteurs de la RFC) : QR code, confirmation par un premier code, 10 codes de secours (empreintes SHA-256,
  usage unique). Un code accepté ne peut pas être rejoué. Après le mot de passe, la connexion attend le code
  5 minutes et 5 essais ; au-delà de 10 codes faux par quart d'heure, le compte refuse tout code.
- **Clés d'accès (WebAuthn, SimpleWebAuthn)** : connexion sans mot de passe, vérification de l'utilisateur
  exigée, clés découvrables, défis à usage unique (5 minutes) stockés en base. Une clé est liée au domaine où elle
  a été créée.
- Activer le TOTP ou ajouter une clé redemande le mot de passe ; désactiver le TOTP ou renouveler les codes de
  secours demande un code. Les routes WebAuthn (JSON) exigent une requête de même origine.
- Le secret TOTP est stocké en base : il ne permet pas d'entrer sans le mot de passe, et les sauvegardes sont
  chiffrées.

## Lancer en local

Prérequis : **Node 24** (22.17 minimum) et **pnpm 10** (`corepack enable`). Rien d'autre : la base de données locale
est un PostgreSQL complet en WebAssembly (PGlite), stocké dans `apps/web/.data/`.

```bash
pnpm install
```

```bash
pnpm dev
```

Ouvre http://localhost:5173 : la première visite te propose de créer ton compte.

**Exercices SQL en local** : il faut deux serveurs MySQL. Avec Docker :

```bash
docker run -d --name mysql57 -p 3357:3306 -e MYSQL_ALLOW_EMPTY_PASSWORD=yes mysql:5.7.44
```

```bash
docker run -d --name mysql84 -p 3384:3306 -e MYSQL_ALLOW_EMPTY_PASSWORD=yes mysql:8.4
```

```bash
MYSQL57_ADDR=127.0.0.1:3357 MYSQL84_ADDR=127.0.0.1:3384 pnpm dev
```

Sur un Mac à puce Apple, ajoute `--platform linux/amd64` à la commande de MySQL 5.7.

**Exercices Java en local** : un JDK 21 (`java` et `javac` dans le `PATH`). Hors Vercel, la correction utilise la JVM
de la machine ; en production, elle tourne dans la sandbox de l'apprenant, sous un utilisateur sans droits.

**Exercices C et assembleur en local** : Linux x86-64 avec `gcc` (paquet `build-essential`) ; sur un autre système, une
machine virtuelle ou un conteneur `linux/amd64`. En production, même principe que Java.

## Vérifier

| Commande             | Ce qu'elle fait                                                                                                                                                             |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test`          | Tous les tests (paquets et application)                                                                                                                                     |
| `pnpm check`         | Types TypeScript et Svelte                                                                                                                                                  |
| `pnpm deps:check`    | Règles d'architecture entre modules                                                                                                                                         |
| `pnpm content:check` | Valide le contenu et exécute chaque solution de référence contre ses tests. Avec `MYSQL57_ADDR` et `MYSQL84_ADDR`, recalcule aussi les résultats attendus des exercices SQL |

## Organisation du contenu

```
content/
  notions/domains.yaml                 lignes de la matrice de compétences (docs/referentiel-competences.md)
  notions/<domaine>/<notion>.md        fiche de notion : en-tête YAML (titre, niveau, durée, résumé, voir aussi) + corps
  tracks/main/sNN-slug/season.yaml     saison : numéro, application, ticket fil rouge, niveau, objectifs, prérequis, moment Claude
  tracks/main/sNN-slug/stNN-slug/      étape : step.yaml (titre, ticket ARE-12…, notions introduites, objectifs, bilan,
                                       questions « Vérifie-toi »), lesson.md (le cours, sections ##), context.md facultatif
  tracks/main/sNN-slug/stNN-slug/eNN-slug/   un exercice (avec brief.md : l'encadré « À savoir »)
  gym/eNN-slug/                        problème d'algorithmique (difficulty et pattern obligatoires)
  sql-du-jour/eNN-slug/                exercice SQL du jour
  atelier/pNN-slug/                    projet de l'Atelier IA : project.yaml, brief.md, examples/<fichiers vérifiés>
  epreuves/niveau-N/                   épreuve : exam.yaml (durée, seuil, sections), intro.md, sujets/<section>/eNN-slug/
```

Toute notion citée par un exercice ou une étape doit avoir sa fiche ; un exercice hors de cette structure est refusé.

## Ajouter un exercice

| Fichier                                                             | Rôle                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `exercise.yaml`                                                     | Type (`php`, `python`, `java`, `c`, `sql`, `quiz`, `predict`, `parsons`), titre, contexte, palier, politique IA, notions ; facultatifs : `hints` (3 aides d'orientation au plus, des questions, jamais la réponse), `why` (question « Pourquoi ? » après réussite), `estimatedMinutes`, `difficulty`, `pattern`                                         |
| `statement.md`                                                      | Énoncé (Markdown)                                                                                                                                                                                                                                                                                                                                       |
| `brief.md`                                                          | Parcours principal : « À savoir pour ce challenge », 80 caractères au moins ; rappelle le cours, jamais la démarche                                                                                                                                                                                                                                     |
| `starter.sql` ou `starter/<fichier>.php`                            | Code de départ (PHP et SQL)                                                                                                                                                                                                                                                                                                                             |
| `solution/`                                                         | Solution de référence, `commentary.md` et, si `why` est défini, `why.md` (montrés seulement après réussite)                                                                                                                                                                                                                                             |
| PHP : `tests/*.php`, `tests/hidden/*.php`, `support/`               | Tests PHPUnit (libellés avec `#[TestDox('…')]`), tests cachés, fichiers de support                                                                                                                                                                                                                                                                      |
| Java : `java.entry`, `tests/**/*.java`, `tests/hidden/`, `support/` | Fichier de l'apprenant (`src/Charge.java`), tests JUnit 5 (libellés avec `@DisplayName`, noms de classes uniques), tests cachés, fichiers de support ; `java.mode: write-tests` et `java.subject` pour un exercice où l'apprenant écrit les tests, avec des mutants (`mutants/*.java`, en-tête `// mutant: description`)                                |
| C : `c.entry`, `tests/*.c`, `tests/hidden/`, `support/`             | Fichier de l'apprenant (`bits.c`, ou `somme.s` en syntaxe Intel), tests qui incluent `epreuve.h` et déclarent `TEST(nom, "libellé")` en début de ligne, en-têtes et fichiers de support ; `c.leaks: false` tant que `free` n'est pas au programme, `c.sanitize: false` pour un exercice de vitesse ; `c.mode: write-tests` et `c.subject` comme en Java |
| SQL : `datasets/*.sql`, `expected.json`                             | Jeux de données (en-tête `-- description:` et `-- hidden: true`), résultats attendus générés                                                                                                                                                                                                                                                            |

Les types sans code se décrivent dans `exercise.yaml` :

- **quiz** : `quiz.questions[]` avec `prompt`, `code` facultatif et `choices[]` (`text`, `correct`). Sert aussi aux
  exemples commentés (questions d'auto-explication).
- **predict** : `predict.code` (`language`, `source`) et `predict.answers[]`. En PHP, Python, Java et C, `content:check` exécute le code
  et vérifie que la réponse de référence est bien sa sortie.
- **parsons** : `parsons.lines[]` dans le bon ordre et `parsons.distractors[]` (intrus). Avec `parsons.php` (`entry`,
  `before`, `after`) et un dossier `tests/`, le programme reconstitué est exécuté : tout ordre qui passe les tests
  est accepté.

Le navigateur ne reçoit jamais les bonnes réponses : les choix et les lignes y sont présentés dans un ordre sans lien
avec celui de l'auteur, et la correction se fait côté serveur.

Lance ensuite `pnpm content:check`. Un exercice dont la solution échoue, ou dont le code de départ réussit déjà, est
refusé.

## Production

Hébergement gratuit : Vercel (offre Hobby) et Neon (PostgreSQL). Variables d'environnement :

| Variable                  | Rôle                                                          |
| ------------------------- | ------------------------------------------------------------- |
| `DATABASE_URL`            | Ajoutée automatiquement par l'intégration Neon                |
| `SETUP_TOKEN`             | Secret à saisir pour créer le compte unique                   |
| `SQL_SANDBOX_SNAPSHOT_ID` | Facultatif : le moteur SQL se prépare depuis la page Réglages |

Le moteur préparé depuis Réglages contient MySQL 5.7, MySQL 8.4, le correcteur Java et le correcteur C. Quand une
nouvelle version du site change l'un d'eux, la page Réglages affiche « à préparer de nouveau ».

Exemple commenté, sans secret : [`apps/web/.env.example`](apps/web/.env.example).

`pnpm vercel-build` construit l'application, vérifie qu'aucune solution ni test caché n'est servi au navigateur
(`pnpm --filter @level-up/web check:leaks`), puis applique les migrations, **en production seulement** : sur une
préversion, elles ne sont appliquées que si `MIGRATE_PREVIEWS=true` (à réserver au cas où chaque préversion a sa
propre branche Neon).

## Licence

Code et contenu : [MIT](LICENSE). Les composants tiers et les correctifs du dossier `patches/` gardent leur propre
licence : voir [THIRD_PARTY.md](THIRD_PARTY.md).
