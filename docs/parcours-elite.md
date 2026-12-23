# Le parcours élite : de débutant à crack

> Objectif : à 100 % du parcours, avoir le niveau attendu par les équipes techniques les plus exigeantes (labos
> d'IA, fabricants de puces, grandes plateformes logicielles) en 2026-2027, **et** le socle d'un cursus
> d'informatique d'université de premier plan (Harvard, MIT, Stanford), puis savoir continuer à progresser en
> autonomie avec les mêmes méthodes.
> Date : 13 décembre 2026. Source du plan : `content/tracks/main/roadmap.yaml`.

## Profil visé

Le parcours est écrit pour un profil précis, et chaque saison nouvelle doit en tenir compte :

- une personne qui écrit déjà un peu de PHP et veut aller beaucoup plus loin ;
- les bases de la programmation sont acquises (variables, syntaxe, structures de contrôle, programmation courante) : ce qui manque,
  c'est la pratique, la profondeur et la rigueur, pas l'initiation ;
- aucune base en mathématiques n'est supposée : elles se construisent pas à pas (saisons 3 et 14), et toute notion
  mathématique est définie avant d'être utilisée ;
- objectif : le niveau des meilleurs ingénieurs des grandes équipes techniques et des diplômés des meilleures
  universités.

Conséquence pour l'écriture : pas de contenu de programmation trop basique (pas de « qu'est-ce qu'une variable »),
mais aucun raccourci en mathématiques.

---

## 1. Ce que ces équipes recherchent

Les offres d'emploi et les grilles d'entretien des grandes équipes techniques se recoupent fortement. Elles
cherchent moins une longue liste de technologies que **des fondamentaux maîtrisés en profondeur**. Le parcours
couvre chacun d'eux :

| Compétence recherchée | Saisons |
|---|---|
| **Algorithmique fondamentale et avancée** | 4 Algorithmes, 8 Structures de données, 15 Graphes, 16 Programmation dynamique, 17 Algorithmique avancée, 25 Algorithmique de pointe, Gym algo tout du long, 37 en conditions d'entretien |
| **Les motifs des entretiens de code** | Hachage, deux pointeurs, fenêtre glissante, sommes cumulées, recherche binaire (y compris sur la réponse), intervalles (4) ; pile, file, tas, top-k (8) ; parcours, tri topologique, union-find, diviser pour régner (15) ; programmation dynamique (16) ; pile monotone, tries, bits (17) ; flots, couplages, problèmes de concours (25). Tous repris dans le Gym, chronométrés |
| **Débogage** | 9 Déboguer méthodiquement, un challenge « corrige le bug » dans chaque saison, 36 diagnostic d'incident |
| **Le système et la machine** | 20 La machine (portes logiques, C et assembleur), 21 Le système d'exploitation, 22 Performance, 23 Concurrence |
| **Réseaux et systèmes distribués** | 27 Réseaux (un transport fiable écrit à la main), 28 Systèmes distribués (Raft implémenté), 30 Architecture des systèmes distribués |
| **Sécurité** | 10 Web et sécurité, 29 Sécurité et cryptographie, 36 sécurité en production |
| **Culture DevOps et observabilité** | 12 Du commit à la production, 36 Production et fiabilité |
| **IA : la comprendre et l'appliquer au code** | 31 Les maths de l'apprentissage, 32 Apprentissage automatique, 33 Transformers, 34 GPU, 35 L'IA appliquée au code, et l'Atelier IA |
| **Code professionnel** | 5 Legacy, 6 Objets et conception, 7 PHP en profondeur, 10 Web et sécurité, 11 Bases de données, 19 Abstraction et types |
| **Communication** | Tickets et revues dès le palier 1, document de conception (30), écrit et entretiens (37) |

### Ce qu'enseigne un cursus d'informatique de premier plan

Les grandes universités (Harvard, MIT, Stanford) partagent un tronc commun que le parcours couvre aussi, avec
la même exigence : savoir **prouver**, pas seulement faire marcher.

| Tronc commun universitaire | Où il est dans le parcours |
|---|---|
| **Introduction à la programmation** | Saisons 1, 6, 7, 13, 18 |
| **Abstraction et conception de logiciel** | 6 Objets et conception, 19 Abstraction et types : contrats, invariant de représentation et fonction d'abstraction, immutabilité, fonctions d'ordre supérieur, types algébriques, tests par propriétés |
| **Mathématiques discrètes et preuve** | 3 Les fondations mathématiques (calcul, pourcentages, puissances, logarithmes, fonctions, sommes), prolongée par 14 Mathématiques discrètes (logique, récurrence, ensembles, dénombrement, arithmétique modulaire, graphes, probabilités discrètes) ; invariants et terminaison (4), récurrence, équations de récurrence et théorème maître (15) ; preuves évaluées à partir des saisons 19 et 24 (preuves à trous, étapes à réordonner, erreur à trouver, contre-exemple vérifié par le code), analyse amortie (17) |
| **Algorithmes et structures de données** | 4, 8, 15, 16, 17, puis 25 (glouton prouvé, poids négatifs, flots, couplages, programmation linéaire, hachage universel, transformée de Fourier) |
| **Théorie du calcul** | Problèmes difficiles en pratique (17), puis automates, grammaires, machines de Turing, indécidabilité, P, NP et NP-complétude (24) |
| **Organisation des machines** | 20 La machine : des portes logiques au processeur, entiers et flottants, C, assembleur x86-64, caches, édition des liens |
| **Systèmes d'exploitation** | 21 : processus, tubes et signaux, ordonnancement, mémoire virtuelle, systèmes de fichiers, un mini-shell |
| **Langages et compilation** | 26 : analyse lexicale et syntaxique, interprète, portée et fermetures, types, compilation vers une machine à pile, optimisations |
| **Bases de données** | 2 et 11 (requêtes, index, transactions, isolation), 30 (moteurs de stockage : arbres B, journaux) |
| **Réseaux** | 10 (HTTP), 27 (couches, IP, TCP, congestion, DNS, un transport fiable) |
| **Systèmes distribués** | 28 (horloges, réplication, consensus, Raft implémenté), 30 |
| **Sécurité et cryptographie** | 10 (failles du Web), 29 (hachage, chiffrement, clés publiques, signatures, TLS, mémoire non sûre, canaux auxiliaires) |
| **Probabilités et statistiques** | 14 (probabilités discrètes), 17 (algorithmes probabilistes), 25 (étape-pont : variance, lois classiques, indicatrices et linéarité de l'espérance, Markov et Tchebychev), 31 (variables aléatoires, lois, espérance et variance, loi des grands nombres, estimation et tests) |
| **Algèbre linéaire et analyse** | 31 (vecteurs, matrices, décompositions, gradient) |
| **Apprentissage automatique** | 32 à 34 |

### Vérification cours par cours

Le tableau compare le parcours aux cours obligatoires publiés par chaque université (conditions du diplôme
d'informatique, consultées en décembre 2026).

| Université | Cours obligatoire | Équivalent dans le parcours |
|---|---|---|
| Harvard | CS 20 (mathématiques discrètes) | Saison 14 |
| Harvard | CS 50, CS 51 (abstraction et conception), CS 61 (programmation système et organisation des machines) | Saisons 1 à 13, 18, 19, 20, 21 |
| Harvard | CS 121 (théorie du calcul) | Saison 24 |
| Harvard | CS 124 (structures de données et algorithmes) | Saisons 15 à 17 et 25 |
| Harvard | Stat 110 (probabilités) | Saisons 14, 25 et 31 |
| MIT | 6.1200 (mathématiques pour l'informatique) | Saison 14 |
| MIT | 6.1210 puis 6.1220 (deux cours d'algorithmique) | Saisons 4, 8, 15 à 17, puis 25 |
| MIT | 6.1910 (structures de calcul : logique, processeur, assembleur) | Saison 20 |
| MIT | 6.1800 (ingénierie des systèmes informatiques) | Saisons 21, 27, 28, 30 |
| Stanford | CS 103 (fondements mathématiques) | Saisons 14 et 24 |
| Stanford | CS 107 (organisation des machines) et CS 111 (systèmes d'exploitation) | Saisons 20 et 21 |
| Stanford | CS 109 (probabilités pour l'informatique) | Saisons 14, 25 et 31 |
| Stanford | CS 161 (algorithmes) | Saisons 15 à 17 et 25 |

Sources : [Harvard, conditions de la concentration](https://csadvising.seas.harvard.edu/concentration/requirements/),
[MIT, diplôme 6-3](https://catalog.mit.edu/degree-charts/computer-science-engineering-course-6-3),
[Stanford, tronc commun](https://www.cs.stanford.edu/bs-core-requirements).

Ce que le parcours ne remplace pas : un diplôme, et les années de cours magistraux. Il donne les mêmes
fondamentaux, pratiqués et vérifiés par du code, au service d'un objectif concret.

---

## 2. Le principe : trois langages, chacun avec son rôle, maîtrisés à fond

- **PHP d'abord, c'est la priorité** : il sert tout de suite au travail. Les paliers 1 à 3 commencent tous en PHP, avec le
  langage en profondeur (saison 7), le Web et la sécurité (10), les bases de données vues depuis PHP (11) et la
  chaîne DevOps de tes applications PHP (12). Les saisons sont écrites dans l'ordre, donc tout le contenu PHP
  arrive en premier.
- **Python pour les mathématiques, l'algorithmique et l'IA** (saisons 13 à 17, 25, 29, puis 31 à 37) : c'est la langue des labos d'IA et de
  la plupart des entretiens d'algorithmique.
- **Java pour l'abstraction et les systèmes** (saisons 18 à 30) : c'est le langage de référence pour apprendre la concurrence, la
  mémoire gérée, la performance d'une machine virtuelle, la construction d'un langage et les systèmes distribués,
  très présent dans les grandes équipes logicielles.
- **C et assembleur pour la machine et le système** (saisons 20, 21 et 29), écrits et exécutés : pointeurs,
  mémoire gérée à la main, conventions d'appel, appels système, un mini-shell, la mémoire non sûre. C'est ce que
  demandent les cursus universitaires et les équipes système.
- **SQL tout du long**, **Shell et YAML** pour le DevOps. **CUDA en lecture seulement**, comme une loupe sur le
  GPU (saison 34) : prédire ce que fait un code, pas apprendre une technologie de plus.
- **Chaque changement de langage est préparé par une étape-pont** : la saison 13 reprend en Python des problèmes
  déjà résolus en PHP, la saison 18 reprend en Java les classes du palier 2, et la saison 31 rafraîchit Python
  avant l'apprentissage automatique. Tu changes de syntaxe, pas de raisonnement.
- **Pas d'outils à la mode survolés.** Kubernetes, les frameworks et les services cloud changent vite et
  s'apprennent en quelques jours quand on a les fondamentaux. Le parcours t'apprend ce qui dure : ce qu'est un
  processus, un conteneur, un cache, une réplication, un gradient.
- **Tout ce qui est enseigné est pratiqué** dans plusieurs challenges, réutilisé dans les saisons suivantes, et
  revient en révision espacée jusqu'à être « ancré ».

---

## 3. Les 5 paliers et les 37 saisons

| Palier | Saisons | Ce que tu sais faire à la fin |
|---|---|---|
| **1 · Débutant** | 1 Premiers pas · 2 Les données · 3 Les fondations mathématiques | Écrire du code PHP qui marche, lire un ticket, interroger une base de données, maîtriser les mathématiques de base dont le code a besoin. |
| **2 · Intermédiaire** | 4 Algorithmes · 5 Le legacy · 6 Objets et conception · 7 PHP en profondeur · 8 Structures de données · 9 Déboguer méthodiquement | Écrire du PHP propre, testé et efficace, connaître le langage en profondeur, reprendre du code existant, déboguer avec méthode. |
| **3 · Avancé** | 10 Web, API et sécurité · 11 Bases de données en profondeur · 12 Du commit à la production · 13 Python · 14 Mathématiques discrètes · 15 Récursion et graphes · 16 Programmation dynamique · 17 Algorithmique avancée | Sécuriser une application Web, maîtriser sa base de données et sa chaîne de livraison, puis les mathématiques discrètes et l'algorithmique fondamentale et avancée en Python. |
| **4 · Élite** | 18 Java · 19 Abstraction et types · 20 La machine · 21 Le système d'exploitation · 22 Performance · 23 Concurrence · 24 Les limites du calcul · 25 Algorithmique de pointe · 26 Langages et compilateurs · 27 Réseaux · 28 Systèmes distribués · 29 Sécurité et cryptographie · 30 Architecture des systèmes distribués | En Java, en C et en assembleur, comprendre ce qui se passe sous ton code, d'une porte logique à des milliers de machines, savoir ce qu'aucun programme ne peut faire, résoudre des problèmes de concours, construire ton propre langage, sécuriser et concevoir un système à grande échelle. |
| **5 · Crack** | 31 Les maths de l'apprentissage · 32 Apprentissage automatique de zéro · 33 Transformers · 34 GPU · 35 L'IA appliquée au code · 36 Production et fiabilité · 37 Le niveau des grandes boîtes | De retour en Python, avec les mathématiques qu'il faut, construire l'informatique de pointe, et le prouver sur des sujets inédits, en temps limité. |

Chaque palier se valide par une **épreuve de passage** : sans IA, chronométrée, sur des sujets jamais vus.

### Le fil qui relie les saisons

Chaque saison s'appuie sur la précédente, et le contexte fictif suit le fil :

- **Paliers 1 et 2, les applications du métier** (Arène, FlottO, Vigie, Scène), en PHP. Algorithmes, legacy,
  conception, puis le langage en profondeur, les structures de données construites à la main, et enfin le
  débogage qui réunit tout.
- **Palier 3** : d'abord le Web, la sécurité, la base de données et la chaîne qui mène le code en production,
  toujours sur les applications du métier. Puis **Volta** (une flotte fictive de robots de livraison) : la
  transition vers Python, les mathématiques discrètes qui fondent tout le reste, le réseau de livraison vu comme
  un graphe, l'optimisation des tournées par programmation dynamique, puis les techniques avancées.
- **Palier 4, de la machine aux systèmes, en Java, en C et en assembleur**, chez **Silice** (un fabricant fictif
  de puces) puis **Nébula** (un labo d'IA fictif). On apprend d'abord à abstraire et à typer (19), puis on descend
  dans une machine, des portes logiques à l'assembleur (20), dans le système qui la fait tourner (21), on la rend
  rapide (22), on y fait travailler plusieurs fils d'exécution (23). On apprend ensuite ce qu'aucun programme ne
  peut faire (24), l'algorithmique des concours (25) et on construit son propre langage (26), avant de relier
  des machines (27), de les faire s'entendre malgré les pannes (28), de les sécuriser (29) et de concevoir un
  système entier (30).
- **Palier 5, chez Nébula, en Python** : les mathématiques de l'apprentissage (31), un apprentissage automatique
  de zéro (32), un transformer (33), pourquoi il tourne sur GPU (34), comment l'IA s'applique au code et comment
  la mesurer (35), comment on sert tout ça en production (36), et les conditions réelles d'entretien (37).

Chaque saison commence par **une étape-pont** qui rappelle ce qui sert de la saison précédente et le montre sous
le nouvel angle.

### Ce qui accompagne le parcours principal

- **La révision** : les notions de toutes les saisons reviennent au bon moment, mélangées.
- **Le Gym algo** : une banque de problèmes d'entretien, entrelacés et chronométrés, classés par motif et par
  difficulté, en PHP puis en Python et Java au fil des paliers. Chaque problème se travaille avec la méthode des
  entretiens : reformuler, exemples et cas limites, approche et coût annoncés, code, tests.
- **Le SQL du jour** : une requête par jour pour garder SQL au chaud.
- **L'Atelier IA** : le loisir créatif autour de Claude Code. Conseillé : partie A pendant les paliers 2 et 3,
  partie B au palier 5, en parallèle de la saison 35.
- **Le moment Claude** de chaque saison, qui s'ouvre quand la saison est acquise sans IA.

### Comment le code est corrigé

- **PHP** : exécuté sur le serveur dans PHP 8.3 compilé en WebAssembly, avec PHPUnit (déjà en place).
- **SQL** : exécuté dans un vrai MySQL 5.7 ou 8.4 (déjà en place).
- **Python** : exécuté sur le serveur dans CPython compilé en WebAssembly (WASI), gratuit, sans service
  externe (déjà en place).
- **Java** : compilé et exécuté avec JUnit dans un environnement isolé, sur le même principe que le moteur SQL.
  (déjà en place).
- **C et assembleur x86-64** : compilés par gcc et exécutés dans un environnement isolé, un processus par test, avec un
  contrôle des erreurs de mémoire, des fuites et des comportements indéfinis (déjà en place).
- **Shell, YAML, CUDA** : prédiction de sortie, remise en ordre de lignes (Parsons), quiz et vérificateurs de
  fichiers de configuration, sans exécution.

---

## 4. Comment le parcours te fait retenir

Le parcours applique les techniques dont l'efficacité est la mieux établie par la recherche en sciences de
l'apprentissage :

| Technique | Où elle est dans le parcours |
|---|---|
| **Pratique de récupération** : se tester plutôt que relire | « Vérifie-toi » après chaque cours, « Rappel express » avant chaque nouveau cours (questions d'étapes déjà lues, l'une récente, l'autre ancienne), quiz, prédictions de sortie, révision |
| **Répétition espacée** | Les notions reviennent en révision juste avant l'oubli (algorithme FSRS). Une notion n'est « ancrée » qu'après une révision réussie plusieurs semaines plus tard |
| **Exemples commentés, puis guidage qui s'efface** | Dans chaque étape : exemple commenté, pratique guidée, pratique libre, ticket |
| **Entrelacement** : mélanger les types de problèmes | Gym algo, SQL du jour, révision mélangée, un **bilan entrelacé** en fin de saison qui reprend aussi les saisons précédentes, et des challenges de saisons plus avancées qui retravaillent d'anciennes notions (invariants en Python et en Java, tri multicritère en Java…). La révision d'une notion pioche dans tous ces challenges, mais seulement parmi ceux des étapes déjà atteintes |
| **Auto-explication** | La question « Pourquoi ? » après chaque réussite, et les questions d'auto-explication des exemples commentés |
| **Difficultés désirables** | Sans IA, aucune réponse donnée si tu bloques. Les aides d'orientation posent des questions, elles ne donnent jamais la solution |
| **Échec productif** | Les notions conceptuelles commencent par un problème à tenter avant le cours |
| **Pratique délibérée chronométrée** | Épreuves de passage, Gym chronométré, et la saison 37 entièrement en conditions d'entretien |

### Les règles de construction de chaque saison

1. **Une étape-pont en ouverture**, qui relie la saison à la précédente (et au langage précédent quand il change).
2. Chaque étape suit le même cycle : **cours court, « Vérifie-toi », exemple commenté, pratique guidée, pratique
   libre, ticket**.
3. À partir de la saison 6, **au moins un challenge « corrige le bug » par saison**. Le débogage revient partout,
   jusqu'à l'incident en production de la saison 36.
4. **Un bilan entrelacé en clôture**, qui mélange les notions de la saison avec celles des précédentes.
5. Les consignes rappellent le cours, **jamais la méthode ni la réponse**. Un test automatique le vérifie.
6. Chaque notion est rattachée à une case de la matrice de compétences (domaine × niveau), et chaque case est
   pratiquée dans plusieurs challenges avant d'être évaluée en épreuve.
7. **Sans IA**, sauf la saison 35 où l'IA est le sujet d'étude, et le moment Claude de fin de saison.

---

## 5. Avancement et durée

Les saisons 1 à 20 sont écrites. Les suivantes sont écrites une par une, dans l'ordre, et chacune est mise en
ligne dès qu'elle est prête et vérifiée. La page Parcours montre
toute la feuille de route, avec les saisons à venir.

Compte environ **1 100 heures** au total, essais ratés, révision et entraînement compris : le détail est dans le
référentiel de compétences (section 7). À 1 h 30 par jour, 6 jours sur 7, cela fait un peu plus de deux ans. Les
exercices des saisons 1 à 20 totalisent environ 170 heures, et l'estimation se précise à mesure que les saisons 21 à
37 s'écrivent. L'ordre est conseillé, et une saison n'est jamais bloquée : seules les épreuves demandent le palier précédent.

---

## 6. Ce que la plateforme ne peut pas faire à ta place

Pour décrocher un poste dans les meilleures équipes, il faut en plus :

- **Des projets visibles** : 2 ou 3 projets publics et soignés (dépôt propre, README, tests). Le mini-shell
  (saison 21), le transport fiable (27), Raft (28), le langage compilé (26), le projet final (37) et l'Atelier
  IA en fournissent la base.
- **Un projet système personnel**, une fois le palier Élite atteint : un petit projet en C++ ou en Rust chez
  toi (par exemple un serveur HTTP ou un moteur de clés-valeurs). C'est un approfondissement, pas un prérequis du
  parcours.
- **Des contributions open source**, même petites : corriger une documentation, puis un bug.
- **Des entretiens blancs avec des humains** : la saison 37 t'y prépare, mais rien ne remplace de parler à voix
  haute devant quelqu'un.
- **L'expérience terrain** : tes tickets au travail, consignés dans le journal sans aucune donnée de l'entreprise
  (référentiel, section 5).

La plateforme te donne le niveau technique et la méthode. Le reste, c'est la régularité.
