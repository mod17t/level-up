# Phase 4 — Choix techniques

> Livrable de la phase 4 du projet **Level Up**, révisé le 1er décembre 2026.
> Pour chaque choix structurant : les alternatives, mon raisonnement et ma recommandation. **C'est toi qui
> valides.**

---

## 0. Les exigences et les critères

**Décisions validées** :
- C'est moi qui développe. Les choix se font **uniquement sur des critères techniques**.
- Level Up est une **application web en ligne**, accessible de partout et depuis plusieurs appareils, avec **ta
  progression sauvegardée**.
- **Tout est gratuit** : on n'utilise que les offres gratuites de plateformes comme Vercel.

Les critères, par ordre d'importance :
1. **Gratuit, durablement** : rester dans les quotas gratuits avec de la marge, et prévoir une solution de repli
   si une offre change.
2. **La sécurité** : l'application est exposée sur internet et exécute du code soumis.
3. **La sauvegarde** : ne jamais perdre ta progression.
4. **La fiabilité** : typage de bout en bout, tests à tous les niveaux.
5. **Rien à administrer** : pas de serveur à maintenir.

**Ce qui ne change pas** : les **exercices** s'exécutent dans les versions de ton environnement (PHP 8.3,
PHPUnit 10, MySQL 5.7 et 8.4).

---

## 1. Les décisions en un coup d'œil

| # | Choix | Recommandation | Coût |
|---|---|---|---|
| C1 | Langage | **TypeScript partout** | — |
| C2 | Framework web | **SvelteKit (Svelte 5)** | — |
| C3 | Hébergement | **Vercel, offre Hobby** : application et fonctions serveur, HTTPS et adresse `*.vercel.app` | Gratuit (usage personnel) |
| C4 | Base de données | **Neon (PostgreSQL serverless) + Drizzle ORM**, région Europe | Gratuit |
| C5 | Exécution du PHP | **PHP 8.3 compilé en WebAssembly (php-wasm), exécuté dans une fonction Vercel** | Gratuit |
| C6 | Exécution de MySQL et des outils | **Vercel Sandbox** : micro-VM isolées, démarrées depuis un instantané préparé | Gratuit dans le quota Hobby |
| C7 | Sauvegardes | **GitHub Actions** : copie chiffrée chaque nuit dans un dépôt privé, plus la restauration intégrée de Neon et l'export depuis l'application | Gratuit |
| C8 | Connexion | **Passkeys**, avec mot de passe et double authentification (TOTP) en secours | — |
| C9 | Multi-appareils | **Progressive Web App**, installable sur le téléphone | — |
| C10 | Éditeur de code | **CodeMirror 6** | — |
| C11 | Format du contenu | **Fichiers versionnés + schémas Zod + validateur** | — |
| C12 | Révision espacée | **ts-fsrs**, la bibliothèque officielle de FSRS | — |
| C13 | Styles | **CSS natif avec les jetons du système de design** | — |
| C14 | Qualité | **Vitest, Playwright, svelte-check, ESLint, Prettier, dependency-cruiser, Stryker** | — |
| C15 | Livraison | **Déploiement automatique par Vercel à chaque push ; vérifications dans GitHub Actions** | Gratuit |

**Coût total : 0 €.** Seule une offre (Vercel Sandbox, C6) a un quota qui reste à mesurer précisément. C'est pourquoi
c'est la première chose que je vérifie en développement, avec une solution de repli prête.

---

## 2. Le détail de chaque choix

### C1 — Langage : TypeScript partout

Un seul langage, typé de bout en bout : les schémas du contenu servent au validateur, au serveur et à l'interface.
C'est le meilleur écosystème pour l'interface (éditeur, glisser-déposer), il fonctionne nativement sur Vercel, et
les bibliothèques clés existent : ts-fsrs, php-wasm, le SDK Vercel Sandbox.

**Alternatives écartées** : PHP ou Python côté serveur. Deux langages pour un même projet, et ni l'un ni l'autre
n'est aussi bien pris en charge par les offres gratuites.

### C2 — Framework web : SvelteKit

| Option | Pour | Contre |
|---|---|---|
| **SvelteKit (Svelte 5)** | Le moins de code pour un résultat donné. Formulaires qui marchent même sans JavaScript. **CSP stricte intégrée**. Pages légères, rapides sur téléphone. Adaptateur officiel pour Vercel | Écosystème plus petit que celui de React, mais suffisant |
| Next.js | Le plus grand écosystème, très intégré à Vercel | Composants serveur et couches de cache : une complexité inutile ici |

**Recommandation : SvelteKit**, dans sa version stable la plus récente au démarrage.

### C3 — Hébergement : Vercel Hobby

| Option | Pour | Contre |
|---|---|---|
| **Vercel Hobby** | Gratuit pour un usage personnel. HTTPS et adresse fournis. Déploiement à chaque push, et une **préversion** de chaque branche. Fonctions jusqu'à 300 s et 2 Go de mémoire. Aucun serveur à administrer | Usage non commercial uniquement, ce qui est ton cas. En cas de dépassement, le compte est suspendu jusqu'au mois suivant (jamais facturé) |
| Netlify ou Cloudflare Pages | Offres gratuites comparables | Cloudflare n'exécute pas Node complet dans ses fonctions, ce qui gêne php-wasm. Pas d'équivalent à Vercel Sandbox |
| Oracle Cloud Always Free (serveur gratuit) | Un vrai serveur gratuit, puissant | Carte bancaire demandée à l'inscription, comptes parfois refusés, serveurs inactifs récupérés par Oracle, et tout à administrer |

**Recommandation : Vercel Hobby**, avec les fonctions dans une région européenne. L'adresse sera de la forme
`level-up-xxx.vercel.app`. Un nom de domaine personnel reste possible plus tard, mais il est payant.

### C4 — Base de données : Neon

| Option | Pour | Contre |
|---|---|---|
| **Neon (PostgreSQL serverless)** | Offre gratuite : 1 Go par projet, largement assez pour ta progression. **Pas de mise en pause** au-delà de l'arrêt automatique après 5 minutes d'inactivité, avec un redémarrage en moins d'une seconde. Branches de base pour les préversions. Intégration native à Vercel | Le premier accès après une pause est un peu plus lent |
| Turso (SQLite distribué) | 5 Go gratuits, compatible SQLite | Offre gratuite moins documentée, sauvegardes moins claires |
| Supabase | PostgreSQL et de nombreux services | Le **projet gratuit est mis en pause après une semaine d'inactivité** : risqué si tu fais une pause dans tes révisions |

**Recommandation : Neon**, en région Europe (Francfort), avec **Drizzle ORM** pour des requêtes typées et des
migrations.

### C5 — Exécution du PHP : php-wasm dans une fonction Vercel

**Je l'ai testé** : PHP 8.3.33 compilé en WebAssembly démarre en **0,14 s** et exécute un script en **0,07 s**. Il
dispose de **toutes les extensions qu'exige PHPUnit** (dom, json, libxml, mbstring, xml, xmlwriter, tokenizer).
Il **n'a aucun accès aux fichiers de la machine** : tout se passe dans un système de fichiers virtuel en mémoire.

| Option | Pour | Contre |
|---|---|---|
| **php-wasm dans une fonction Vercel** | Gratuit, rapide, et isolé par WebAssembly : le code soumis ne peut faire aucun appel système vers la machine. **Les tests cachés restent sur le serveur**. Le moteur PHP 8.3 pèse environ 30 Mo, loin de la limite de 250 Mo par fonction | Pas d'appel à des commandes externes depuis le PHP, ce dont les exercices n'ont pas besoin. Il faut un délai maximal et une limite de mémoire, que je pose |
| php-wasm dans le navigateur | Aucun serveur | Les tests cachés seraient visibles dans le navigateur |
| Vercel Sandbox pour tout | Un vrai Linux | Consomme le quota pour des exercices qui n'en ont pas besoin |

**Recommandation : php-wasm côté serveur** pour tous les exercices PHP et d'algorithmique, soit la grande majorité.
Le bouton « Exécuter » pourra aussi tourner **dans ton navigateur**, instantanément et même hors connexion, avec les
seuls tests visibles. « Soumettre » passe toujours par le serveur.

⚠️ Ce qui reste à confirmer, et que je vérifie au tout début du développement : **PHPUnit 10 lui-même** dans
php-wasm. Mon environnement de travail bloque son téléchargement, donc je n'ai pu tester que ses extensions. Si
PHPUnit pose problème, le repli est un petit lanceur de tests compatible avec les assertions de PHPUnit.

### C6 — Exécution de MySQL et des outils : Vercel Sandbox

Les exercices SQL ont besoin de **vrais MySQL 5.7 et 8.4**, et certains exercices d'outils comme Deptrac et
Infection, les tickets complets et les vérificateurs IA ont besoin d'un **vrai Linux**. Aucune plateforme gratuite
ne fournit de MySQL 5.7 : l'offre gratuite de MySQL d'Aiven est d'ailleurs supprimée en décembre 2026.

**Vercel Sandbox** fournit des **micro-VM Linux isolées** (de la même famille que celles d'AWS Lambda) :
- avec `sudo` et l'installation de paquets ;
- avec **le réseau sortant entièrement coupé** (`deny-all`) ;
- avec des **instantanés** : on prépare une fois une machine avec PHP 8.3, PHPUnit 10, MySQL 5.7, MySQL 8.4 et les
  outils, puis chaque session redémarre depuis cet instantané.

Le fonctionnement prévu :
- **une sandbox par séance de travail SQL** : MySQL démarre une fois, puis chaque requête prend une fraction de
  seconde ;
- **une base temporaire par exécution**, recréée depuis le jeu de données ;
- **un arrêt automatique** après 10 minutes sans activité. Le maximum de l'offre Hobby est de 45 minutes.

⚠️ **Le quota gratuit est à mesurer.** Les chiffres que j'ai trouvés pour l'offre Hobby (environ 5 heures de
processeur actif par mois et 5 000 créations) viennent d'une source tierce, que je n'ai pas pu vérifier sur la page
officielle. Pour un seul utilisateur qui fait du SQL quelques heures par mois, ça semble suffisant. **C'est la
première chose que je mesure en développement.** Si le quota ne suffit pas, voici les replis, par ordre de
préférence :
1. **TiDB Cloud Starter** (gratuit, compatible MySQL) pour les exercices SQL. Les règles propres à MySQL 5.7, comme
   l'absence de CTE et de fonctions de fenêtrage, sont alors vérifiées par une analyse de ta requête.
2. Exécuter les exercices lourds dans **GitHub Actions** (gratuit, mais 1 à 2 minutes d'attente). Ça convient aux
   tickets complets et aux épreuves, pas aux exercices interactifs.

**Sécurité** : seul ton compte peut lancer du code, avec une limite de soumissions par minute et au plus 2
exécutions simultanées. Aucune sandbox n'a accès au réseau, et chaque exécution a un délai maximal.

### C7 — Sauvegardes

Trois niveaux, tous gratuits :
1. **La restauration intégrée de Neon**, qui permet de revenir à un instant récent.
2. **Une copie complète chaque nuit**, faite par GitHub Actions, **chiffrée**, et stockée dans un **dépôt GitHub
   privé** dédié, avec 30 jours d'historique.
3. **Un export de ta progression** en un clic depuis l'application, dans un fichier lisible (JSON).

**Une restauration est testée automatiquement chaque semaine** dans GitHub Actions, sur une base temporaire.

### C8 — Connexion

**Recommandation : passkeys** (bibliothèque SimpleWebAuthn), avec en secours un mot de passe haché en Argon2id et
une double authentification TOTP.
- Les passkeys **résistent à l'hameçonnage**, se synchronisent entre tes appareils, et permettent de se connecter en
  un geste sur téléphone.
- S'y ajoutent des codes de secours, la liste de tes sessions avec révocation, une limitation des tentatives, et
  **des inscriptions fermées** après la création de ton compte.

### C9 — Multi-appareils

**Recommandation : une Progressive Web App.** Le site s'installe sur l'écran d'accueil de ton téléphone et s'ouvre
comme une application.
- **Sur ordinateur** : tout, en particulier l'écriture de code.
- **Sur téléphone** : révision du jour, exercices de prédiction et de Parsons, fiches et progression.

Ta progression est sur le serveur : tu reprends là où tu en étais, quel que soit l'appareil.

### C10 — Éditeur de code

**Recommandation : CodeMirror 6.** Il est léger, accessible, utilisable sur téléphone et compatible avec une CSP
stricte. Monaco, l'éditeur de VS Code, est trop lourd pour un téléphone.

### C11 — Format du contenu

Un dossier par exercice, versionné dans Git :

```
content/
  tracks/main/s02-donnees/e03-amendes-non-payees/
    exercise.yaml      # type, notions, palier, contexte, politique IA, moteur SQL
    statement.md       # énoncé et ticket
    starter.sql        # code de départ
    tests/             # tests (dont les cachés) et messages d'échec
    solution/          # solution de référence et commentaire
  concepts/sql/left-join.md
  competencies.yaml    # la matrice de compétences
```

La commande `pnpm content:check`, lancée aussi en CI, fait trois vérifications :
- les schémas Zod ;
- chaque **solution de référence passe ses propres tests** ;
- la **couverture de la matrice de compétences**.

Le contenu est intégré à chaque déploiement : publier un exercice, c'est le pousser sur le dépôt.

### C12 — Révision espacée

**Recommandation : ts-fsrs**, la bibliothèque officielle du projet FSRS (algorithme FSRS-6), placée derrière une
interface du module Review.

### C13 — Styles

**Recommandation : du CSS natif**, avec les jetons du système de design de la phase 3. Les polices sont servies
par l'application : aucun appel externe, et une CSP plus stricte.

### C14 — Qualité

| Outil | Rôle |
|---|---|
| **TypeScript strict + svelte-check** | Typage de tout le code |
| **Vitest** | Tests unitaires et d'intégration, dont l'exécution réelle de PHP en WebAssembly |
| **Playwright** | Tests de bout en bout sur ordinateur et sur téléphone, et **non-régression visuelle** par rapport aux maquettes |
| **ESLint + Prettier** | Règles de code et formatage |
| **dependency-cruiser** | Les règles de dépendances entre modules, vérifiées en CI |
| **Stryker** | Tests de mutation sur le domaine |
| **Dependabot + `pnpm audit`** | Failles connues dans les bibliothèques |

### C15 — Livraison

- **Vercel déploie automatiquement** chaque push sur la branche principale. Chaque autre branche obtient une
  **préversion** avec sa propre adresse, et sa propre branche de base de données grâce à Neon.
- **GitHub Actions** lance toutes les vérifications (typage, lint, tests, règles de dépendances, validation du
  contenu, Playwright). La mise en production n'a lieu que si elles passent.
- **Surveillance gratuite** : une tâche planifiée de GitHub Actions vérifie toutes les heures que le site répond. En
  cas d'échec, elle ouvre une *issue* sur le dépôt, et GitHub t'envoie un e-mail.

Les quotas gratuits de GitHub Actions (2 000 minutes par mois pour un dépôt privé) suffisent largement.

---

## 3. Architecture technique

Le diagramme de déploiement, reporté de la phase 2 :

```mermaid
flowchart LR
    subgraph Appareils["Tes appareils"]
        PC[Ordinateur<br/>navigateur]
        TEL[Téléphone<br/>application installée]
        IDE[Ton IDE<br/>commande levelup]
    end

    subgraph Vercel["Vercel (offre Hobby, gratuite)"]
        WEB[Application SvelteKit<br/>pages et fonctions serveur]
        PHPW[Fonction d'exécution PHP<br/>php-wasm 8.3, isolé]
        SBX[Vercel Sandbox<br/>micro-VM sans réseau :<br/>MySQL 5.7 et 8.4, outils]
    end

    NEON[(Neon PostgreSQL<br/>Europe, gratuit<br/>ta progression)]
    GHA[GitHub Actions<br/>tests, sauvegardes,<br/>surveillance]
    BK[(Dépôt GitHub privé<br/>sauvegardes chiffrées)]

    PC & TEL & IDE -->|HTTPS| WEB
    WEB --> NEON
    WEB --> PHPW
    WEB -->|SDK, session par séance| SBX
    GHA -->|chaque nuit| NEON
    GHA --> BK
    GHA -->|toutes les heures : le site répond ?| WEB
```

### Sécurité
- **Accès** : HTTPS (fourni par Vercel), passkey ou mot de passe avec TOTP, inscriptions fermées.
- **En-têtes** : CSP stricte (aucun script ni style inline), protection contre l'intégration dans une autre page,
  politique de référent restrictive.
- **Exécution du code** :
  - PHP dans WebAssembly, sans accès au système ;
  - MySQL et outils dans des micro-VM sans réseau ;
  - délais et limites de mémoire partout ;
  - seul ton compte peut soumettre du code.
- **Secrets** (clé de la base, clé de chiffrement des sauvegardes) : dans les variables d'environnement chiffrées de
  Vercel et dans les secrets de GitHub. Jamais dans le dépôt.
- **Preuves terrain** : un contrôle refuse les contenus suspects (blocs de code, adresses e-mail). C'est un
  garde-fou, pas une garantie : la règle reste de n'y mettre aucune donnée de l'entreprise.

### Ce que tu devras faire, toi
Tout est gratuit, sans carte bancaire. Je te fournirai un guide pas à pas.
1. **Créer un compte Vercel** (offre Hobby) avec ton compte GitHub, et importer le dépôt.
2. **Ajouter Neon** depuis la place de marché de Vercel, en un clic. Les variables de connexion sont ajoutées
   automatiquement.
3. **Ajouter 2 secrets dans GitHub** : la clé de chiffrement des sauvegardes, et la clé d'accès à la base pour la
   sauvegarde nocturne.

---

## 4. Plan de la phase 5 (développement)

Le plan est de commencer par **un parcours complet qui fonctionne de bout en bout**, puis d'élargir.
L'application est **en ligne dès la première étape**.

| Étape | Livrable | Ce qui fonctionne à la fin |
|---|---|---|
| **5.0 Les vérifications à risque** (avant tout le reste) | PHPUnit 10 dans php-wasm ; mesure du coût d'une séance SQL dans Vercel Sandbox par rapport au quota Hobby | On sait si le plan gratuit tient, ou on bascule sur un repli **avant** d'avoir construit dessus |
| **5.1 Le squelette, en ligne** | Monorepo, compte avec passkey et TOTP, chargement du contenu, exécution PHP et SQL, sauvegardes, CI/CD | **Depuis ton téléphone ou ton ordinateur**, tu te connectes, tu ouvres un exercice, tu soumets, et tu vois les résultats des tests |
| **5.2 La saison 1 complète** | Les 5 étapes de la saison 1, les paliers (exemple, Parsons, prédiction, libre, ticket), les états de challenge, la solution après réussite, la maîtrise, les fiches | **Une saison entière, de bout en bout**, avec la règle « aucune réponse pendant un challenge » garantie par des tests |
| **5.3 Progresser** | Révision avec FSRS, écran Aujourd'hui, carte de compétences, niveaux, épreuve du niveau 2, installation sur téléphone | La boucle quotidienne complète, sur tous tes appareils |
| **5.4 Saison 2 (SQL), Gym et SQL du jour** | MySQL 5.7 et 8.4, diff des résultats, premiers problèmes du Gym, commande `levelup` | Tes priorités SQL et algorithmique en place |
| **5.5 Atelier IA, partie A** | Projets 1 à 4, vérificateurs (schémas, hooks simulés, faux `claude`), galerie | Le parcours loisir démarre |
| **5.6 et suivantes** | Une saison à la fois, puis la partie B du parcours IA | — |

Chaque étape est livrée avec ses tests et sa documentation, puis présentée pour validation.

---

## 5. Ce que je te demande de valider

1. **Les 15 choix** du tableau de la section 1. Tu peux en contester un ou plusieurs individuellement.
2. **Le point de vigilance du quota de Vercel Sandbox** (C6), et l'ordre des replis.
3. **Le plan de la phase 5**, qui commence par l'étape 5.0 : vérifier les deux points à risque avant de construire.
