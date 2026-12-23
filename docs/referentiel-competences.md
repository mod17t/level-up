# Référentiel de compétences : de débutant à crack

> Ce document structure **tout** Level Up autour d'un objectif mesurable : qu'à la fin, tu sois un crack.
> Il définit ce que « crack » veut dire concrètement, les 5 niveaux pour y arriver, les épreuves de passage, et
> la façon dont chaque contenu de la plateforme sert ce but.
> Date : 1er décembre 2026.

---

## 1. Ce que « crack » veut dire ici

« Crack » n'est pas un sentiment : c'est une liste de choses que tu sais faire, **mesurées sur des sujets que tu
n'as jamais vus, sans IA et en temps limité**. Au niveau 5, tu sais :

1. **Livrer un ticket** de difficulté moyenne de bout en bout, sur n'importe laquelle des 4 applications : le
   comprendre, concevoir, coder, tester et documenter, puis rédiger la merge request. Sans blocage, et dans une
   estimation juste à ±25 %.
2. **Diagnostiquer un incident** à partir de logs, d'une stack trace et d'une session de débogage, en moins de 30
   minutes sur des cas types.
3. **Résoudre un problème d'algorithmique inédit** de difficulté moyenne en moins de 25 minutes, avec la
   complexité optimale, et savoir l'expliquer.
4. **Écrire et optimiser des requêtes SQL complexes**, lire un `EXPLAIN`, choisir un index, éviter un N+1, et
   connaître les limites de MySQL 5.7 face à la 8.0.
5. **Reprendre du code legacy** : le couvrir de tests de caractérisation, puis le refactorer sans régression.
6. **Concevoir un module** (ports, DTO, dépendances contrôlées) et défendre ses choix par écrit dans un ADR.
7. **Faire une revue de merge request** qui trouve au moins 80 % des problèmes importants, avec des commentaires
   utiles.
8. **Sécuriser** : repérer et corriger les failles classiques (OWASP), gérer correctement authentification,
   autorisations et secrets.
9. **Maîtriser l'IA** : piloter Claude Code dans tous ses usages (configuration, skills, hooks, MCP, sous-agents,
   automatisation, boucles d'agents), construire un agent avec un modèle local, et **mesurer** la qualité de ce
   que l'IA produit.
10. **Garder tout ça dans la durée** : au moins 90 % de tes notions sont « ancrées », c'est-à-dire réussies en
    révision après plusieurs semaines.

### Ce qu'une plateforme peut et ne peut pas faire

Le modèle de Dreyfus (1980), une référence sur l'acquisition des compétences, décrit 5 stades : novice, débutant
avancé, compétent, performant, expert. Les deux derniers reposent sur **l'expérience réelle** : avoir vu beaucoup
de situations différentes, en vrai.

Level Up peut t'amener de façon fiable jusqu'au niveau 4. Pour le niveau 5, la plateforme fournit l'entraînement,
les épreuves et la mesure, et y ajoute des **preuves terrain** : tes vrais tickets au travail, consignés sans aucune
donnée de l'entreprise (section 5). C'est la combinaison des deux qui fait un crack, pas la plateforme seule.

---

## 2. Les 5 niveaux

| Niveau | Nom | Stade de Dreyfus | Ce qui le caractérise | Contenu associé |
|---|---|---|---|---|
| **1** | Débutant | Novice | Tu suis une procédure connue sur un cas guidé | Saisons 1 à 3 |
| **2** | Intermédiaire | Débutant avancé | Tu reconnais les situations classiques, tu les traites proprement en PHP et tu débogues avec méthode | Saisons 4 à 9 |
| **3** | Avancé | Compétent | **Tu mènes un ticket standard de bout en bout, en autonomie**, et tu maîtrises le Web, la sécurité, les bases de données, la chaîne DevOps, puis les mathématiques discrètes et l'algorithmique fondamentale et avancée en Python | Saisons 10 à 17 |
| **4** | Élite | Performant | En Java, en C et en assembleur, tu abstrais et types proprement, tu comprends la machine, le système d'exploitation, les limites théoriques du calcul, les réseaux, les systèmes distribués et la cryptographie, tu résous des problèmes de concours, tu construis ton propre langage, tu conçois une architecture et tu la défends par écrit | Saisons 18 à 30 |
| **5** | **Crack** | Expert | Tu construis l'informatique de pointe (mathématiques de l'apprentissage, apprentissage automatique, GPU, IA appliquée au code, production) et tu le prouves sur l'inédit | Saisons 31 à 37, épreuve finale et preuves terrain |

Le détail des 37 saisons, des compétences recherchées par les grandes équipes et des techniques d'apprentissage
est dans `docs/parcours-elite.md`.

Tu commences au niveau 1. Chaque niveau suivant s'obtient par une épreuve, une fois son contenu associé
terminé : l'épreuve du niveau 2 arrive après les saisons 1 à 3, celle du niveau 3 après les saisons 4 à 9, et
ainsi de suite.

Le parcours IA, qui reste un loisir sans note, a ses propres jalons : partie A terminée, puis partie B terminée.
Le niveau 5 demande que la **partie A soit terminée** et que le **projet de démonstration IA** soit réalisé
(section 4.1).

---

## 3. La matrice de compétences

Chaque case décrit ce que tu **sais faire** à ce niveau. Chaque colonne correspond à un palier du parcours (section 2) :
une notion compte au niveau de la saison qui la présente la première fois. Toutes les notions de la plateforme sont
rattachées à une ligne de cette matrice, et chaque ligne reprend mot pour mot `content/notions/domains.yaml` (un test le
vérifie). Un domaine que le parcours n'aborde qu'à un palier plus avancé l'indique dans ses premières cases.

| Domaine | Niv. 1 | Niv. 2 | Niv. 3 | Niv. 4 | Niv. 5 (crack) |
|---|---|---|---|---|---|
| **PHP** | Syntaxe moderne, types, tableaux, fonctions | POO, typage strict vérifié par PHPStan, enums et objets immuables, générateurs, SPL, Composer et PSR, ce que fait le moteur | Une application Web PHP sécurisée, sa base de données vue depuis PHP et sa chaîne de livraison | Appliquer à ton PHP ce que t'apprennent Java, le C et la machine : contrats, mémoire, performance, concurrence | Tu sais pourquoi un code PHP est lent ou faux, et tu le prouves sur des sujets inédits en temps limité |
| **SQL** | SELECT, WHERE, ORDER BY, NULL, jointures, GROUP BY, requêtes préparées | Les requêtes du palier 1 lues et corrigées dans du code PHP existant, et pratiquées au SQL du jour | Index B-tree, EXPLAIN, transactions et ACID, isolation, verrous, N+1, fonctions de fenêtrage, modélisation | Moteurs de stockage (arbres B, journaux structurés en fusion), partitionnement, transactions distribuées | Optimisation sur gros volumes, MySQL 5.7 contre 8.0 et plan de migration, requêtes inédites en temps limité |
| **Algorithmique** | Boucles, tableaux, trier avec les fonctions du langage | Complexité, hachage, deux pointeurs, recherche binaire, intervalles, invariants, sommes cumulées ; pile, file, liste chaînée, arbre binaire de recherche, tas | Récursion, diviser pour régner, backtracking, BFS et DFS, plus courts chemins, union-find, programmation dynamique, glouton, structures et techniques avancées | Glouton prouvé, plus courts chemins entre toutes les paires, flots et couplages, programmation linéaire, hachage universel, problèmes de concours | Problème moyen inédit en moins de 25 min, problème difficile en moins de 60 min, preuve de complexité |
| **Mathématiques pour l'informatique** | Calculs et divisions entières, fractions et pourcentages, puissances, logarithmes, équations, fonctions, sommes | Raisonner sur une boucle : invariant, terminaison et coût d'un algorithme | Logique et démonstrations, récurrence, ensembles et relations, dénombrement, arithmétique modulaire, graphes, probabilités discrètes | Preuves évaluées, automates, grammaires, calculabilité, réductions et NP-complétude ; espérance, variance et inégalités de probabilités ; l'arithmétique de la cryptographie | Algèbre linéaire, gradient, variables aléatoires, estimation et tests ; modéliser un problème en probabilités |
| **Conception** | Nommer, découper en fonctions | Classes qui protègent leurs règles, interfaces, exceptions, composition, SOLID, injection de dépendances | Patterns usuels, HTTP en détail, concevoir une API REST | Contrats et types algébriques, valeurs immuables ; architecture à grande échelle et document de conception | Monolithe modulaire, ADR, arbitrages argumentés, conception de système en entretien |
| **Legacy** | Lire et tracer du code ancien | Comprendre un contrôleur ZF1, tests de caractérisation, refactorings sûrs | Refactorer un module legacy sous tests, au travail (Doctrine 1 compris) | Seams, sprout et wrap, méthode Mikado | Plan de migration d'un sous-système legacy, mené par étapes sans régression |
| **Tests** | Premier test PHPUnit | Assertions, cas limites, fixtures, un test qui empêche un bug de revenir | Mocks et doubles, TDD sur un bug, tests en Python | JUnit, tests par propriétés, tests fonctionnels, Behat, tests de mutation | Stratégie de test d'un module, non-régression visuelle, tests fiables et rapides |
| **Débogage** | Lire ce que dit un test qui échoue | Lire un message d'erreur, reproduire par un test, isoler par dichotomie, tracer l'état, reconnaître les bugs classiques | Diagnostiquer avec les journaux, les métriques et EXPLAIN, sur une application Web et sa chaîne de livraison | Profileur, débogueur sur du C, bugs de concurrence et d'état partagé | Diagnostic d'incident en production sous pression, post-mortem sans reproche |
| **Sécurité** | Ne jamais faire confiance aux entrées, requêtes préparées contre l'injection SQL | Les réflexes du palier 1 appliqués au code objet et au code legacy | Failles OWASP (XSS, CSRF, SSRF), mots de passe et sessions, jetons et OAuth2, modélisation des menaces | Hachage, chiffrement, clés publiques, signatures, TLS, mémoire non sûre du C, canaux auxiliaires ; OIDC avec Keycloak, Vault, CSP | Revue de sécurité d'une fonctionnalité, sécurité en production |
| **Outillage** | Git de base, lancer un projet avec Docker Compose | Branches, rebase et conflits, git bisect | Xdebug, logs, terminal efficace | Compilateur et éditeur de liens, débogueur et profileur, Linux avancé | Diagnostic d'incident rapide, pipeline CI conçu de zéro |
| **Front** | HTML et CSS de base | JavaScript moderne, DOM | SASS, Webpack, lecture de MooTools | Highcharts, accessibilité, CSP sans inline | Interface accessible et performante, migration de code legacy front |
| **Écosystème** | Savoir ce que fait chaque brique | Cache, logs Monolog | RabbitMQ, Elasticsearch | Feature flags (Unleash), observabilité avec ELK | Architecture orientée événements, gestion des pannes |
| **Métier** | Vocabulaire de la flotte et des caméras | Contrats, kilométrage, amendes, coût total de possession (TCO), statuts de caméras | Fiscalité, baux, conservation des enregistrements | Multi-tenant, règles métier complexes | Traduire un besoin métier flou en ticket précis |
| **Pratiques pro** | Lire un ticket | Découper un ticket, message de commit | Estimer en fourchette, description de MR, demander de l'aide | Revue de code utile, documentation (Diátaxis) | Estimations calibrées, mentorat, communication claire en cas de crise |
| **Python** | Pas encore au programme : Python arrive à la saison 13 | Pas encore au programme : Python arrive à la saison 13 | Bases, collections et compréhensions, fonctions, classes et dataclasses, itérateurs et générateurs, décorateurs, tests et typage ; mathématiques et algorithmique en Python | Algorithmique de pointe et cryptographie en Python | Calcul numérique et apprentissage automatique sans bibliothèque ; tu sais pourquoi un code Python est lent |
| **Java** | Pas encore au programme : Java arrive à la saison 18 | Pas encore au programme : Java arrive à la saison 18 | Pas encore au programme : Java arrive à la saison 18 | Classes et records, collections et génériques, exceptions, streams, JUnit ; types algébriques, mémoire de la JVM, concurrence et modèle mémoire | Java en production et en entretien : tu sais pourquoi un code Java est lent ou faux, sur un sujet inédit |
| **Machine et concurrence** | Pas encore au programme : la machine arrive à la saison 20 | Pas encore au programme : la machine arrive à la saison 20 | Processus, fichiers et conteneurs vus depuis le terminal | Portes logiques et processeur, entiers et flottants, C et assembleur, pile et tas, caches ; processus, mémoire virtuelle, fichiers ; threads, verrous, interblocages, atomicité | Raisonner sur la performance et la justesse d'un programme concurrent réel, jusqu'au calcul parallèle sur GPU |
| **Systèmes distribués et conception** | Pas encore au programme : le Web arrive à la saison 10 | Pas encore au programme : le Web arrive à la saison 10 | HTTP, API REST, ce que coûte un aller-retour réseau | Couches réseau, TCP, DNS ; réessais et idempotence, horloges logiques, réplication, consensus, partitionnement, cache, files de messages ; document de conception | Concevoir et défendre un système à grande échelle sur un sujet inédit, en entretien |
| **Apprentissage automatique** | Pas encore au programme : l'apprentissage automatique arrive à la saison 32 | Pas encore au programme : l'apprentissage automatique arrive à la saison 32 | Pas encore au programme : l'apprentissage automatique arrive à la saison 32 | Pas encore au programme : l'apprentissage automatique arrive à la saison 32 | Évaluer honnêtement, régression, descente de gradient, classification, dérivation automatique, réseaux de neurones, attention et transformers, écrits de zéro |
| **Performance et GPU** | Pas encore au programme : le coût d'un code arrive à la saison 4 | Estimer le coût d'un algorithme avant de l'exécuter | Repérer une requête lente avec EXPLAIN, et un N+1 depuis PHP | Mesurer avant d'optimiser, profiler, constantes cachées, caches et localité, mémoire de la JVM, benchmark honnête | Modèle d'exécution d'un GPU, produit matriciel par tuiles, Amdahl et roofline, calcul sur plusieurs GPU |
| **DevOps et observabilité** | Savoir ce que font un conteneur, un pipeline et un déploiement | Lire le Dockerfile et le Docker Compose de ton projet | Terminal efficace, conteneurs, services composés, intégration continue, déploiement, logs structurés, métriques et alertes | Ce qu'il y a sous un conteneur : processus, mémoire virtuelle, réseau | Traces corrélées, objectifs de fiabilité et budget d'erreur, déploiement progressif, diagnostic d'incident, postmortem |
| **IA appliquée au code** | Pas encore au programme : saison 35 (l'Atelier IA reste ouvert en loisir) | Pas encore au programme : saison 35 (l'Atelier IA reste ouvert en loisir) | Pas encore au programme : saison 35 (l'Atelier IA reste ouvert en loisir) | Pas encore au programme : saison 35 (l'Atelier IA reste ouvert en loisir) | Relire du code généré, spécifier, écrire les tests qui encadrent l'IA, construire un agent de code et l'évaluer |
| **IA** *(loisir)* | Claude Code au quotidien, prompts clairs | CLAUDE.md, skills, plan mode | Hooks, MCP, sous-agents, automatisation | Boucles d'agents, evals, modèles locaux, RAG | Agent maison complet, mesuré, sûr |

---

## 4. Les épreuves de passage

Chaque niveau se valide par une **épreuve**. Les règles sont les mêmes pour toutes :
- **Sans IA, chronométrée, sur des sujets inédits**, que tu n'as jamais vus et qui ne reviendront jamais en
  exercice.
- **Rattrapable autant que tu veux**, avec de nouveaux sujets, mais au moins **7 jours** après la tentative
  précédente. C'est l'espacement qui rend la réussite significative.
- **Un niveau obtenu reste acquis.** Un indicateur discret montre si tes notions sont toujours ancrées.

| Épreuve | Contenu | Seuil de réussite |
|---|---|---|
| **Vers le niveau 2** (environ 2 h) | 1 ticket guidé, 6 requêtes SQL, 3 petits problèmes PHP « boucles et calculs » (parcourir un tableau, ou calculer juste avec les mathématiques de la saison 3 : pourcentages, puissances, logarithmes, équations, sommes ; au moins un calcul par tentative), 1 lecture de code legacy | 80 % des tests, aucune notion déjà enseignée du niveau 1 sous « acquise » |
| **Vers le niveau 3** (environ 3 h) | 1 ticket complet sur une application, 2 problèmes moyens d'algorithmique, 1 refactoring sous tests, 1 bug à corriger, 1 jeu de tests à écrire | Ticket livré, 2 problèmes résolus en moins de 40 min chacun, refactoring sans régression, des tests qui attrapent chaque version boguée |
| **Vers le niveau 4** (environ 4 h) | 2 tickets sur deux applications, 1 optimisation SQL (plan d'exécution ou N+1), 2 problèmes d'algorithmique, 1 incident à diagnostiquer, 1 revue de MR, 1 conception d'API ou de module avec ses compromis (l'ADR complet est réservé à l'épreuve finale) | Diagnostic en moins de 45 min, problèmes bloquants trouvés en revue, choix de conception justifiés |
| **Vers le niveau 5 : l'épreuve finale** (une journée, en deux demi-journées) | 4 tickets blancs, un par application ; 3 problèmes moyens et 1 difficile ; 1 incident ; 1 revue de MR ; 1 ADR | Voir les 10 critères de la section 1, plus les conditions de la section 5 |

### 4.1 Le projet de démonstration IA
Pour le niveau 5, tu construis une automatisation de ton choix : un agent, une boucle d'agents ou un pipeline. Elle
doit être accompagnée d'une **suite d'evals que tu écris toi-même**, et la réussir. Elle est vérifiée par les
vérificateurs locaux (sans API) et par une checklist. Ça reste un projet fun, mais c'est aussi la preuve que tu
sais **mesurer** ce que produit l'IA.

---

## 5. Les preuves terrain

Pour le niveau 5, la plateforme te demande **au moins 10 tickets réels** livrés au travail, consignés dans ton
journal.

**Ce que tu consignes** : un libellé de ton choix, ton estimation et le temps réel, si tu as utilisé l'IA, les
retours de revue reçus (en résumé, avec tes mots), et ce que tu as appris.

**Ce que tu ne consignes jamais** : le texte du ticket, du code, des noms de clients ou de collègues, des données.
La plateforme te le rappelle à chaque saisie.

**Initiative** : tu peux faire **valider ces preuves par une personne expérimentée de ton équipe**, en lui montrant
ton journal. C'est optionnel, mais ça donne du poids à ton niveau.

---

## 6. Comment tout le contenu sert cet objectif

Pour que rien ne manque, la structure se vérifie automatiquement :

1. **Chaque notion est rattachée à une case** de la matrice (domaine × niveau). Une notion sans case n'a rien à
   faire dans la plateforme.
2. **Chaque case est couverte** par au moins 5 exercices, dans au moins 2 contextes différents (applications ou
   domaines). Pour les cases d'algorithmique et de SQL, c'est au moins 10 exercices.
3. **Chaque critère d'épreuve est entraîné avant** : on ne te teste jamais sur quelque chose que la plateforme ne
   t'a pas fait pratiquer.
4. **Ces règles sont vérifiées par la CI du contenu**, comme la règle « la solution de référence passe ses
   propres tests ». Une case vide ou un critère non entraîné bloque la publication.

### Volume visé
| Domaine | Exercices à la fin |
|---|---|
| Algorithmique (Gym compris) | environ 300 problèmes, tous les patterns |
| SQL (SQL du jour compris) | environ 200 requêtes |
| PHP | environ 150 exercices |
| Les autres domaines | 30 à 60 chacun |
| Tickets complets | environ 50, plus les tickets blancs |

---

## 7. Combien de temps

C'est une estimation, à affiner avec ton journal de calibration. Elle part des durées prévues pour chaque exercice :
les saisons 1 à 20 totalisent environ 170 h d'exercices. En comptant la lecture des cours, les essais ratés et les
reprises, il faut à peu près le double.

| Bloc | Volume estimé |
|---|---|
| Saisons 1 à 20 (écrites) | environ 340 h |
| Saisons 21 à 37 (à écrire, plus longues et plus difficiles) | environ 430 h |
| Révision, Gym et SQL du jour | environ 150 h |
| Problèmes d'entretien hors de la plateforme (LeetCode et autres, 150 à 300 problèmes) | environ 150 h |
| Épreuves de passage | environ 20 h |
| **Total du parcours** | **environ 1 100 h** |
| Parcours IA (21 projets, loisir) | environ 120 h en plus |

**Ordre de grandeur** :
- à environ 8 h par semaine (1 h les jours de semaine et 3 h le week-end), il faut compter **un peu plus de deux ans et demi** ;
- à environ 12 h par semaine, il faut compter **un peu moins de deux ans**.

Le critère de réussite initial (« mener un ticket de bout en bout ») n'attend pas la fin : il est couvert par les saisons
1 à 12, soit environ 120 h de travail. La suite sert l'objectif des grandes entreprises technologiques.
