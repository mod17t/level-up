# Phase 1 — Recherche : ce qui fait vraiment progresser vite

> Livrable de la phase 1 du projet **Level Up**, une plateforme d'apprentissage personnelle.
> Objectif : retenir les principes dont l'efficacité est démontrée, et montrer comment chacun devient une
> fonctionnalité concrète de la plateforme.
> Date : 1er décembre 2026.

---

## 0. L'essentiel en une page

| # | Principe retenu | Ce que ça devient dans la plateforme |
|---|---|---|
| 1 | **Se tester plutôt que relire** (*retrieval practice*) | Chaque notion se termine par un exercice où tu **produis** une réponse : du code, une requête ou une réponse courte. Très peu de QCM. |
| 2 | **Espacer les révisions** (*spaced repetition*) | Une file de révision quotidienne d'environ 15 min, planifiée par l'algorithme FSRS. On y révise des mini-exercices exécutables, pas des flashcards passives. |
| 3 | **Mélanger les types de problèmes** (*interleaving*) | En révision et au Gym algo, l'exercice ne te dit pas quelle technique utiliser. La reconnaître fait partie de l'exercice. |
| 4 | **Retirer l'aide au fur et à mesure** (exemples guidés, puis à compléter, puis libres) | Chaque notion suit une échelle : exemple commenté → code à trous ou Parsons → exercice libre → ticket réel. L'aide diminue quand ta maîtrise augmente. |
| 5 | **Chercher un peu avant le cours** (*productive failure*) | Les notions conceptuelles (index, N+1, découplage…) commencent par un défi court, sans enjeu, que tu tentes avant l'explication. |
| 6 | **Feedback immédiat et précis** | Les tests automatiques renvoient des messages pédagogiques (« ta requête renvoie 12 lignes, on en attend 9 : pense aux véhicules sans contrat »), pas un simple « échec ». |
| 7 | **Viser la maîtrise, pas la complétion** (*mastery learning*) | Une notion n'est **acquise** que si tu la réussis sans indice, puis de nouveau après un délai. La carte de compétences affiche cet état réel. |
| 8 | **Prédire, puis expliquer** (PRIMM, auto-explication) | Avant d'exécuter du code, tu prédis ce qu'il va faire. Après une solution, une question « pourquoi ? » t'oblige à formuler ton raisonnement. |
| 9 | **Varier les contextes pour transférer** (Gick & Holyoak, 1983) | Chaque module est un **ticket** sur l'une de **quatre applications fictives** : FlottO (gestion de flotte), Vigie (télésurveillance par caméras), Scène (billetterie) et Arène (tournois). Le Gym et le SQL du jour piochent dans des domaines variés. Une même notion est pratiquée dans plusieurs contextes. |
| 10 | **Apprendre d'abord, déléguer ensuite** (étude Anthropic 2026) | Pour chaque notion du parcours principal, un palier « sans IA » est obligatoire avant le palier « avec Claude ». Aucune IA n'est intégrée à la plateforme. |
| 11 | **Mesurer plutôt que ressentir** (étude METR 2025) | Un journal de calibration compare ton estimation à ton temps réel, avec et sans IA. |
| 12 | **Motiver sans infantiliser** (théorie de l'autodétermination) | Pas de mascotte ni de séries punitives. Des progrès visibles, des choix libres, des défis à ton niveau. |

---

## 1. Ce qui me paraît discutable dans la demande (et ce que je propose)

Voici les points à faire évoluer par rapport à l'idée de départ.

### 1.1 « Utiliser Claude à 200 % » et « progresser très vite » peuvent se contredire
L'étude contrôlée publiée par Anthropic en janvier 2026 est la plus pertinente ici. Des développeurs
majoritairement juniors apprenaient une nouvelle bibliothèque. Le groupe aidé par l'IA a obtenu **50 %** au quiz
de compétences, contre **67 %** pour le groupe sans IA. L'écart le plus fort portait sur le **débogage**, et le
gain de vitesse n'était pas significatif. Le facteur décisif était **la manière** d'utiliser l'IA : poser des
questions conceptuelles préservait l'apprentissage, déléguer l'écriture du code le dégradait.

**Proposition** : maîtriser Claude oui, mais dans cet ordre : *comprendre → faire seul → faire avec Claude →
automatiser avec Claude*. C'est inscrit dans la structure (principe 10). Le parcours IA enseigne autant à
**vérifier** et **diriger** l'IA qu'à lui déléguer du travail.

### 1.2 Un parcours unique pour toutes les notions : oui, mais avec un filet
Introduire chaque notion là où elle sert est la bonne approche : on retient mieux ce qu'on applique tout de
suite. Le risque est d'**éparpiller** une notion sur plusieurs modules, ce qui la rend difficile à retrouver et à
réviser.

**Proposition** : en plus du parcours, un **référentiel** de fiches courtes indexées par notion, chacune liée aux
exercices où elle intervient. La révision espacée se fait par notion, pas par module.

### 1.3 Le style LeetCode n'est pas le cœur de ton métier
Les plateformes type LeetCode préparent aux entretiens. Au quotidien en PHP, le gain vient surtout de la
**complexité appliquée** (`in_array` dans une boucle, N+1, tri en mémoire au lieu d'un tri SQL) et des
**structures de données**.

**Proposition** : un Gym algo organisé par patterns classiques, avec des énoncés concrets tirés de domaines variés
(billetterie, jeux, musique, finance, logistique, gestion de flotte…), plus quelques problèmes abstraits
classiques. Il garde toute sa place, puisque l'algorithmique est une priorité.

### 1.4 Le legacy enseigné contient des briques en fin de vie
- **MySQL 5.7** n'a plus de support depuis octobre 2023, donc plus de correctifs de sécurité. La plateforme
  enseigne ses limites (pas de CTE, pas de fonctions de fenêtrage, `ONLY_FULL_GROUP_BY`…) et ce que la 8.0
  apporte. Ce sera utile le jour de la migration.
- **Zend Framework 1** (fin de vie en 2016) et **Doctrine 1** : on apprend à les **lire, tester et isoler**, pas
  à écrire du code neuf avec.

### 1.5 La correction automatique a des limites selon les sujets
| Type d'exercice | Correction automatique fiable ? |
|---|---|
| PHP, SQL, algo, refactoring | **Oui** : tests exécutés en bac à sable |
| Architecture (dépendances) | **Oui en partie** : règles Deptrac ou PHPat vérifiées automatiquement |
| Configuration Claude (CLAUDE.md, hooks, skills, scripts headless) | **Oui en partie** : validation de structure et exécution de scénarios |
| Qualité d'un prompt | **Non** : pas d'API Claude dans la plateforme (décision validée). Une grille d'auto-évaluation la remplace |
| Revue de code, découpage de ticket, communication | **Partielle** : grille critériée et comparaison à une réponse de référence |

Je serai transparent à chaque fois qu'un exercice n'est pas entièrement corrigeable automatiquement.

### 1.6 Exécuter du code soumis = un bac à sable obligatoire
Même sur une plateforme personnelle, le code des exercices s'exécutera dans des conteneurs isolés : sans réseau,
avec des limites de temps et de mémoire. Ce sera traité en phase 4.

### 1.7 Le compte utilisateur
**Décision validée** : Level Up est en ligne, accessible depuis tous tes appareils. Le compte est donc
indispensable, et sa sécurité aussi : passkeys, ou mot de passe avec double authentification, sans connexion par
réseau social (voir la phase 4).

### 1.8 Ampleur du contenu
Le socle couvre une vingtaine de domaines. À titre indicatif, le contenu complet représente **150 à 250
exercices**. D'où l'approche que tu proposes : un parcours de bout en bout d'abord, puis l'élargissement.

---

## 2. Sciences de l'apprentissage

Ces principes sont les mieux établis par la recherche en psychologie cognitive et en didactique de
l'informatique.

### 2.1 Se tester (pratique de récupération)
- **Preuve** : la méta-revue de Dunlosky et al. (2013) évalue 10 techniques d'étude. Seules deux obtiennent la
  note maximale : **se tester** et **espacer**. Relire, surligner et résumer sont jugés peu utiles. Les formats
  où l'on produit la réponse (rappel libre, réponse courte) battent les QCM (Roediger & Karpicke, 2006).
- **Dans la plateforme** :
  - Chaque leçon s'ouvre sur 1 ou 2 questions de rappel sur les notions précédentes, et se ferme sur un exercice.
  - Les réponses sont produites : code, requête, sortie attendue, réponse courte.
  - La théorie reste courte, environ 5 minutes de lecture, et débouche toujours sur une pratique.

### 2.2 Espacer les révisions
- **Preuve** : la méta-analyse de Cepeda et al. (2006) sur plus de 300 expériences montre que la pratique
  espacée bat la pratique massée. L'algorithme FSRS, open source et utilisé par Anki, planifie chaque révision au
  moment où l'oubli devient probable.
- **Dans la plateforme** :
  - Une **file du jour** mêle cartes de rappel et mini-exercices exécutables.
  - Une notion réussie revient à J+2, J+7, J+21 et ainsi de suite, selon FSRS.
  - Une échéance manquée ne te pénalise pas : la file se réorganise.

### 2.3 Mélanger les types de problèmes
- **Preuve** : mélanger des problèmes de types différents améliore la capacité à **choisir** la bonne méthode
  (Rohrer & Taylor, 2007). Dunlosky lui accorde une utilité « modérée ».
- **Dans la plateforme** : les révisions et le Gym mélangent les notions, et l'étiquette du pattern n'est
  révélée qu'après résolution.

### 2.4 Retirer l'aide progressivement
- **Preuve** :
  - Pour un novice, étudier des **exemples résolus** est plus efficace que résoudre seul (théorie de la charge
    cognitive, Sweller).
  - Cet avantage s'inverse quand on progresse : c'est l'*effet de renversement d'expertise* (Kalyuga et al.,
    2003).
  - Retirer progressivement les étapes d'un exemple (*fading*, Renkl & Atkinson, 2003) fait le pont vers
    l'autonomie.
  - Les **problèmes de Parsons**, où l'on remet des lignes de code dans l'ordre, accélèrent l'apprentissage sans
    nuire au résultat (Ericson et al., 2022, revue systématique ITiCSE).
- **Dans la plateforme** :
  - Une échelle en 4 paliers : **exemple commenté → complétion ou Parsons → exercice libre → ticket**.
  - Si tu réussis vite, on saute des paliers. Si tu bloques, on te propose le palier inférieur.

### 2.5 Chercher avant le cours (échec productif)
- **Preuve** : la méta-analyse de Sinha & Kapur (2021) porte sur 53 études. Faire chercher un problème **avant**
  l'enseignement améliore la compréhension conceptuelle (g ≈ 0,37 à 0,58 quand le dispositif est bien conçu).
  L'effet s'inverse chez les très jeunes élèves et pour les procédures simples.
- **Conciliation avec 2.4** : pour une **procédure** (syntaxe, commande), on commence par l'exemple. Pour un
  **concept** (pourquoi un index, pourquoi l'injection de dépendances, pourquoi le N+1), on commence par un défi
  court de 10 minutes maximum, sans enjeu, suivi de l'explication.

### 2.6 Feedback immédiat, précis et orienté action
- **Preuve** : un feedback efficace répond à trois questions : où vais-je, où en suis-je, que faire ensuite
  (Hattie & Timperley, 2007).
- **Dans la plateforme** :
  - Chaque test d'exercice a un message rédigé pour enseigner.
  - Les retours d'analyse statique (PHPStan, PHP-CS-Fixer) sont affichés et expliqués en français.
  - En SQL, on te montre le diff entre ton résultat et le résultat attendu.

### 2.7 Aucune réponse pendant un challenge
- **Principe** : voir la réponse trop tôt supprime l'effort qui fait apprendre. **Décision validée** : rien,
  dans la plateforme, ne donne la réponse pendant un challenge. Tu te débrouilles.
- **Dans la plateforme** :
  - **Pas de solution, pas de squelette de code, pas de bouton « voir la réponse »** tant que le challenge n'est
    pas réussi.
  - Les seules aides possibles sont des **questions d'orientation**, sans code ni solution (« quelle structure
    donne un accès en O(1) ? »). Elles sont **désactivées par défaut** et réactivables dans les réglages. Leur
    usage est enregistré : une notion réussie avec une aide n'est pas « acquise » et reviendra.
  - Ce qui aide sans donner la réponse : les **messages des tests** qui disent *ce qui* échoue (« 12 lignes au
    lieu de 9 »), jamais *comment* corriger, et la **fiche de notion**, que tu peux consulter.
  - La **solution commentée** ne s'ouvre **qu'après réussite**, pour comparer ton approche à d'autres et leurs
    complexités.
  - Un challenge peut être **mis de côté** et repris plus tard. Le mettre de côté ne révèle rien. Il revient
    dans ta file de révision.

### 2.8 Viser la maîtrise
- **Preuve** : l'apprentissage par maîtrise (Bloom, 1968 et 1984) ne fait avancer que lorsqu'une notion est
  maîtrisée, avec rattrapage ciblé, et donne des gains importants. La pratique délibérée (Ericsson) cible ses
  faiblesses avec du feedback. Ses effets sont réels mais plus modestes que ce qu'on a longtemps affirmé
  (Macnamara et al., 2014). Il ne faut donc pas promettre de miracle.
- **Dans la plateforme** :
  - Une **carte de compétences** distingue quatre états : *découvert*, *pratiqué*, *acquis* (réussi sans aide)
    et *ancré* (réussi après espacement).
  - Le tableau de bord recommande d'abord tes points faibles.
  - Les prérequis sont **recommandés** mais jamais bloquants : tu restes libre.

### 2.9 Prédire et s'expliquer
- **Preuve** : la méthode **PRIMM** (Predict, Run, Investigate, Modify, Make ; Sentance et al., 2019) commence
  par **lire et prédire** avant d'écrire. L'**auto-explication** (Chi et al., 1989) améliore la compréhension.
- **Dans la plateforme** :
  - Des exercices « que va afficher ce code ? » et « que va renvoyer cette requête ? », particulièrement utiles
    pour le legacy.
  - Après une réussite, une question « pourquoi cette solution est-elle en O(n log n) ? » à réponse libre, que
    tu compares avec la solution commentée.

### 2.10 Motivation sans infantilisation
- **Preuve** : selon la théorie de l'autodétermination (Deci & Ryan), la motivation durable vient de
  l'**autonomie**, du sentiment de **compétence** et du **lien**. Les effets de la gamification sont positifs
  mais très dépendants du contexte (Hamari et al., 2014). Les récompenses extrinsèques peuvent nuire à l'intérêt
  intrinsèque.
- **Dans la plateforme** :
  - **Oui** : progression réelle visible (carte de compétences, historique), choix du prochain sujet, défis
    ajustés à ton niveau, séries *souples* (comme 5 jours sur 7), jalons qui ont du sens (« premier ticket legacy
    livré avec tests »).
  - **Non** : mascotte, confettis à chaque clic, classement, perte de série punitive.

---

## 3. Algorithmique

### Ce qui fonctionne
- **Apprendre des schémas de résolution plutôt que des problèmes isolés**. Il n'existe pas d'essai contrôlé sur
  les catalogues de patterns de type « Grokking ». L'approche est en revanche cohérente avec la théorie de
  l'acquisition de schémas (Sweller), avec le mélange des problèmes (2.3) et avec la pratique des experts
  (Skiena, *The Algorithm Design Manual*).
- **Une méthode explicite de résolution** : celle de Pólya (*How to Solve It*, 1945) adaptée au code. Comprendre,
  construire des exemples, écrire une solution naïve, analyser sa complexité, optimiser, coder, tester.
- **La régularité plutôt que l'intensité** : un problème par jour avec révision espacée vaut mieux que dix le
  week-end (2.2).

### Dans la plateforme : le Gym
- **Les patterns couverts** :
  - parcours et structures de base : deux pointeurs, fenêtre glissante, tables de hachage et comptage, sommes
    préfixes ;
  - recherche et tri : recherche binaire (y compris sur la réponse), tri, intervalles ;
  - graphes et arbres : BFS, DFS, tri topologique, union-find ;
  - techniques avancées : tas et top-K, pile monotone, backtracking, glouton, programmation dynamique.
- **Contextualisés dans des domaines variés** (section 8.1) :
  - créneaux de salle de concert qui se chevauchent (intervalles) ;
  - doublons dans une bibliothèque musicale (hachage) ;
  - les 10 joueurs au meilleur ratio sur une saison (tas) ;
  - anomalies de kilométrage d'un véhicule (fenêtre glissante) ;
  - caméras silencieuses depuis plus de 10 minutes dans un flux de signaux de vie (fenêtre glissante, tas) ;
  - règles horaires qui se chevauchent, y compris celles qui passent minuit (intervalles circulaires) ;
  - trouver la règle active à l'instant d'une détection parmi des milliers (tri et recherche binaire) ;
  - supprimer les détections en double sur une image (recouvrement de rectangles, suppression des non-maxima) ;
  - limiter à une alerte par minute et par caméra (fenêtre glissante, seau à jetons) ;
  - dépendances entre tâches d'un chantier (tri topologique) ;
  - meilleure série de victoires d'une équipe (programmation dynamique) ;
  - des problèmes abstraits classiques, sans habillage.
- **La complexité appliquée à PHP** :
  - un `array` PHP est une table de hachage ordonnée : `isset` est en O(1), `in_array` en O(n) ;
  - le coût d'un `array_merge` dans une boucle ;
  - les générateurs pour économiser la mémoire ;
  - les structures SPL (`SplPriorityQueue`, `SplObjectStorage`).
- Une **fiche méthode** est imposée sur les problèmes difficiles. Tu écris ton approche et sa complexité **avant**
  de coder, et la plateforme les compare à la solution.
- Les tests incluent des **jeux de données volumineux** avec limite de temps : une solution O(n²) échoue là où
  une O(n) passe, et le message explique pourquoi.

---

## 4. Développement d'applications, conception et legacy

### 4.1 Lire du code est la compétence n°1
- **Preuve** : une étude de terrain sur des professionnels montre qu'environ **58 %** du temps de développement
  est consacré à **comprendre** du code (Xia et al., 2018, *IEEE TSE*).
- **Dans la plateforme** :
  - Des exercices de **lecture** dédiés : tracer l'exécution, trouver l'origine d'une donnée, dessiner le flux
    d'une requête dans du code de style ZF1.
  - Des **exercices de débogage** à partir de stack traces, de logs Monolog et de sessions Xdebug simulées.
  - La démarche est hypothétique et systématique (Zeller, *Why Programs Fail*).

### 4.2 Travailler sur du legacy sans rien casser
- **Références** :
  - Feathers, *Working Effectively with Legacy Code* (2004) : le legacy, c'est du code sans tests. Les outils
    sont les *seams*, les tests de caractérisation, *sprout method* et *wrap method*.
  - Fowler, *Refactoring* (2ᵉ éd., 2018).
  - La méthode Mikado pour les refactorings longs.
- **Dans la plateforme : le « Legacy Lab »**
  - On te donne du code fictif « à l'ancienne » : contrôleur ZF1-like, `Doctrine_Query`, SQL concaténé, état
    global.
  - Tu écris d'abord les **tests de caractérisation**, puis tu refactores.
  - La correction exécute **des tests cachés qui figent le comportement d'origine**. Ton refactoring doit les
    passer tous.
  - On vérifie aussi que tes propres tests détectent des régressions, en injectant des mutations dans le code
    (tests de mutation).

### 4.3 Conception et architecture
- **Références** :
  - SOLID (Martin) ;
  - *Design Patterns* (GoF), utilisés avec parcimonie ;
  - Ousterhout, *A Philosophy of Software Design* (2018) : modules profonds, complexité ;
  - Evans, *Domain-Driven Design* (2003) ;
  - Cockburn, architecture hexagonale (2005) ;
  - monolithe modulaire, ADR (Nygard, 2011).
- **Dans la plateforme** :
  - Des exercices de conception corrigés par **des tests d'architecture** : règles Deptrac ou PHPat (« le domaine
    *Amendes* ne dépend pas de l'infrastructure »), Ports et DTO attendus.
  - Des **cas de modélisation** (bail immobilier, contrat de location longue durée) comparés à une solution
    commentée avec ses compromis.
  - Des diagrammes UML à produire en PlantUML ou Mermaid. Leur structure est vérifiée automatiquement.
  - L'**injection de dépendances Symfony câblée à la main** : écrire les définitions de services sans
    autowiring et comprendre les erreurs du conteneur.

### 4.4 Tests
- **Preuve** : la méta-analyse de Rafique & Mišić (2013) trouve un effet du **TDD** sur la qualité positif mais
  modeste, et un effet sur la productivité incertain. On l'enseigne comme un **outil** utile dans certains cas
  (logique métier, correction de bug), pas comme un dogme.
- **Dans la plateforme** :
  - Des exercices « écris le test qui échoue » : on fournit un bug, tu écris le test qui le reproduit.
  - Des mocks et doubles de test avec PHPUnit 10.
  - Des scénarios **Behat** (Gherkin) écrits à partir de critères d'acceptation.
  - Une introduction à la non-régression visuelle avec Playwright, en comparant des captures.

### 4.5 Livraison et pratiques d'équipe
- **Preuve** : la recherche DORA (Forsgren, Humble & Kim, *Accelerate*, 2018 ; rapport DORA 2025) associe la
  performance aux **petits lots**, à l'**intégration continue**, au **feedback rapide** et aux **tests
  automatisés**. Le rapport 2025 conclut que **l'IA amplifie** l'existant : les bonnes pratiques en tirent
  profit, les mauvaises s'aggravent.
- **Dans la plateforme** : des modules Git (rebase, conflits), GitLab CI (écrire un pipeline), Phinx
  (migrations réversibles) et Docker. Ils s'appliquent dans les tickets.

### 4.6 Revue de code
- **Preuve** : chez Microsoft, la revue de code sert d'abord à **transférer des connaissances** et à partager le
  contexte. Elle trouve moins de défauts qu'on ne le croit (Bacchelli & Bird, 2013). Chez Google, l'accent porte
  sur des changements **petits** et des revues rapides, avec une forte dimension pédagogique (Sadowski et al.,
  2018).
- **Dans la plateforme** :
  - Des **merge requests simulées** : un diff à relire, des problèmes cachés (bug, faille, N+1, nommage) et des
    commentaires à rédiger selon le format *Conventional Comments*.
  - La correction compare les problèmes que tu as trouvés à la liste attendue.
  - On travaille aussi la **réception** d'une revue : trier des commentaires et y répondre.

---

## 5. Usage de l'IA : ce que disent les données

| Source | Constat | Conséquence pour la plateforme |
|---|---|---|
| Anthropic, essai contrôlé (janv. 2026) | Avec l'IA : 50 % au quiz contre 67 % sans. Le plus gros écart est en débogage. Les questions conceptuelles préservent l'apprentissage, la délégation totale le dégrade | Palier « sans IA » obligatoire, exercices de débogage sans IA |
| METR (juil. 2025) | Des développeurs expérimentés sont **19 % plus lents** avec l'IA alors qu'ils se croient 20 % plus rapides. La mise à jour de février 2026, avec des outils récents, ne trouve pas d'effet net significatif | Journal de **calibration** : mesurer plutôt que ressentir |
| DORA (sept. 2025) | 90 % d'adoption, environ 30 % de faible confiance dans le code généré. L'IA amplifie les pratiques existantes | Revue critique systématique du code généré. Les fondamentaux (tests, CI, petits lots) avant l'IA |
| Anthropic Education Report (avr. 2025) | Environ 47 % des conversations étudiantes sont « directes » : on demande la réponse, avec peu d'engagement | Aucune IA intégrée à la plateforme, aucune réponse pendant un challenge |
| Anthropic, *AI Fluency* (cadre des 4D) | **Delegation, Description, Discernment, Diligence** : savoir quoi déléguer, bien décrire, juger le résultat, rester responsable | Ossature des exercices « avec Claude » |

**Traduction concrète** :
- **La règle « sans IA »** (décision validée) s'applique à **tout ce qui n'est pas le parcours IA** : challenges,
  tickets, Gym algo, SQL du jour et révisions se font **sans IA**. Le parcours IA est le seul espace où l'IA
  est l'objet même de l'exercice.
- **La règle des deux paliers** : chaque notion a un palier « mains nues » et un palier « avec Claude ». Le
  « moment Claude » d'une saison ne s'ouvre qu'une fois la notion réussie sans IA. Dans le
  second, on évalue ta capacité à **cadrer, vérifier et corriger**, pas seulement le résultat.
- **Pas d'IA intégrée** (décision validée) : la plateforme n'appelle pas l'API Claude. Claude s'utilise à côté,
  dans Claude Code.
- **Le mode Learning de Claude Code** pour ton travail quotidien : ce style de sortie intégré ajoute des
  explications et te laisse des `TODO(human)` à coder toi-même. Il est présenté dès la saison 1.
- **Des exercices de revue de code généré par IA**, contenant des erreurs plausibles : API inventée, faille
  d'autorisation, requête N+1, test qui ne teste rien.
- **Des exercices « faut-il utiliser l'IA ici ? »** sous forme de mises en situation : code sensible, données
  client, apprentissage d'une notion nouvelle, tâche répétitive…
- **La confidentialité** :
  - repérer secrets et données personnelles dans un prompt avant l'envoi ;
  - configurer des `permissions.deny` et un **hook** qui bloque la lecture des `.env` ;
  - n'utiliser que des données fictives.

---

## 6. Le parcours IA : construire pour le plaisir

### 6.1 L'intention
**Décisions validées** : ce parcours est un **loisir**. Tu le suis pendant tes temps de repos, pour te simplifier
la vie et construire des choses pour le fun. C'est aussi une compétence qui deviendra incontournable.

Il se fait en deux temps :
- **Partie A, « Claude à 200 % »** : d'abord la maîtrise complète de Claude et de Claude Code (projets 1 à 11).
- **Partie B, « Au-delà de Claude »** : ensuite, les **modèles en local** et les autres concepts qui comptent
  (fonctionnement d'un LLM, embeddings, RAG, evals, agents faits maison, multimodal, sécurité, personnalisation)
  (projets 12 à 20). Le projet 21 est ouvert à tes propres idées.

Conséquences :
- **Une seule progression continue**, faite d'une suite de projets, sans modules théoriques séparés. Chaque
  fonctionnalité ou concept arrive **au moment où le projet en a besoin**, comme dans le parcours principal.
- **Pas de note ni de pression** : ni file de révision imposée, ni maîtrise à valider. Tu tiens une **galerie de
  projets** : ce que tu as construit, des captures, ce que tu as appris.
- **Aucune clé API obligatoire** :
  - en partie A, tout passe par Claude Code avec ton abonnement, sauf le projet 11, optionnel ;
  - en partie B, les modèles locaux sont **gratuits**. Ils permettent de coder une boucle d'agent de A à Z sans
    payer d'API.

### 6.2 Des outils récents, une compréhension durable
**Décision validée** : on s'entraîne toujours sur les **outils et modèles les plus récents**, mais chaque étape
distingue deux choses.

| Le geste (change vite) | Ce qui reste (durable) |
|---|---|
| La commande, le fichier, l'outil ou le modèle du moment (`/goal`, `SKILL.md`, Ollama, tel modèle open-weight…) | Le concept derrière : contexte limité, vérification, déterminisme contre probabilité, moindre privilège, compromis taille, qualité et vitesse |

Chaque étape porte une mention **« vérifié le … »**, avec la version des outils utilisés. Quand un outil évolue, on
ne met à jour que la partie « geste ». C'est pour ça que la partie B ne fige **aucun nom de modèle** : on choisit le
meilleur modèle ouvert du moment qui tourne sur ta machine. Le projet 5 consiste d'ailleurs à construire ta propre
**veille** des nouveautés.

### 6.3 Sources, par ordre de priorité

**Partie A (Claude)** :
1. **Claude Academy** (anciennement Anthropic Academy, `academy.claude.com`) : *AI Fluency*, *Claude Code 101*,
   *Claude Code in Action*, *Introduction to agent skills*, *Introduction to subagents*, *Introduction to Model
   Context Protocol*, *Building with the Claude API*.
2. **Dépôt `anthropics/courses`** (archivé en septembre 2026, toujours valable sur le fond) : tutoriel de prompt
   engineering, *real world prompting*, *prompt evaluations*, *tool use*.
3. **Documentation de Claude Code** (`code.claude.com/docs`), la référence pour les fonctionnalités actuelles.
4. **Blog Engineering d'Anthropic** : *Building effective agents*, *Writing effective tools for agents*,
   *Effective context engineering*, *Agent Skills*, *Effective harnesses for long-running agents*, *Harness design
   for long-running application development*, *Demystifying evals for AI agents*, *The components of agent
   memory*…

**Partie B (au-delà de Claude)** :
1. **Documentation des outils locaux** : Ollama, llama.cpp et LM Studio. Ollama et LM Studio reposent tous deux sur
   llama.cpp, et un modèle au format GGUF fonctionne dans les trois.
2. **Comprendre les LLM** : la série *Neural Networks: Zero to Hero* d'Andrej Karpathy (dont « Let's build GPT »),
   le *LLM Course* de Hugging Face, et *The Illustrated Transformer* de Jay Alammar.
3. **Sécurité** : l'*OWASP Top 10 for LLM Applications*.
4. **Cadre légal** : le règlement européen sur l'IA (*AI Act*) et le RGPD, dans ce qu'ils changent pour un
   développeur.
5. **Les fiches des modèles** (*model cards*) et leurs licences, lues d'un œil critique, comme les classements de
   modèles.

> ⚠️ Limite : le réseau de mon environnement bloque `academy.claude.com`. J'ai établi le catalogue des cours à
> partir de résultats de recherche. La documentation Claude Code et le blog Engineering ont été lus directement.

### 6.4 La progression : 21 projets

#### Partie A — Claude à 200 %

| # | Ce que tu construis | Ce que le projet introduit | Ce qui reste |
|---|---|---|---|
| 1 | **Un jeu en terminal** (quiz, roguelike…) | Premiers pas dans Claude Code : la boucle agentique, accepter ou refuser une action, les permissions, revenir en arrière (checkpoints) | Un LLM peut se tromper avec aplomb. C'est toi qui restes responsable du résultat |
| 2 | **Le jeu s'agrandit** (sauvegardes, scores, niveaux) | **Plan mode**, le cycle explorer → planifier → coder → commiter, des prompts clairs (contexte, contraintes, exemples) | Bien décrire, c'est la moitié du résultat. On planifie avant d'agir |
| 3 | **Ton Claude à toi** | **CLAUDE.md** (utilisateur et projet), mémoire automatique, `settings.json`, styles de sortie (Learning, Explanatory), ligne de statut | Le contexte est une ressource limitée : tout ce qui est chargé à chaque session a un coût |
| 4 | **Un compagnon de révision pour Level Up** (génère des quiz à partir de tes notes) | **Skills** (`SKILL.md`) et commandes personnalisées | Encapsuler un savoir-faire pour le réutiliser |
| 5 | **Un veilleur automatique** (nouveautés de l'IA, sorties de jeux, prix…) avec un résumé quotidien | Mode **headless** `claude -p`, sortie JSON, scripts shell, **tâches planifiées**, `/loop` | Rendre déterministe tout ce qui peut l'être, et ne laisser au modèle que le jugement |
| 6 | **Des garde-fous** pour tous tes projets | **Hooks** (formatage et tests automatiques après chaque modification, blocage des secrets), règles de permission, sandbox | Une règle qui ne doit jamais être enfreinte s'écrit en code, pas en consigne |
| 7 | **Brancher Claude à ton monde** | **MCP** : utiliser un serveur existant, puis écrire le tien (par exemple, un serveur qui expose ta progression Level Up) | Un bon outil pour un agent a un nom clair, des réponses concises et des erreurs utiles |
| 8 | **Une équipe d'agents** pour une app perso (suivi sportif, budget…) | **Sous-agents** personnalisés (relecture, tests, documentation), exécution en parallèle, worktrees | Isoler le contexte. Un vérificateur indépendant voit ce que l'auteur ne voit pas |
| 9 | **Le gros projet en autonomie** | **Boucles longues** : `/goal`, agent teams, *dynamic workflows*, avec une liste de fonctionnalités, un fichier de progression et des commits fréquents | Une boucle d'agents ne tient que si chaque tour vérifie son propre travail |
| 10 | **Ta boîte à outils** | **Plugins** : regrouper tes skills, hooks, agents et serveurs MCP, et créer ta propre marketplace | Ce que tu construis une fois te sert partout, y compris au travail (sans données de l'entreprise) |
| 11 | *(Optionnel, si un jour tu prends l'API)* **Ton agent Claude de A à Z** | Agent SDK, Messages API, tool use, prompt caching | La boucle agentique vue de l'intérieur |

#### Partie B — Au-delà de Claude

| # | Ce que tu construis | Ce que le projet introduit | Ce qui reste |
|---|---|---|---|
| 12 | **Un mini-modèle de langage** qui invente des noms de groupes de musique | Tokenisation, probabilités du prochain token, température, échantillonnage ; puis le principe du *transformer* et de l'attention, expliqué en schémas | Un LLM prédit le prochain token. Tout le reste en découle : hallucinations, sensibilité au prompt, non-déterminisme |
| 13 | **Ton premier modèle local** | Ollama (ou LM Studio), modèles **open-weight**, **quantification** (formats GGUF, Q4 contre Q8), mémoire nécessaire, longueur de contexte, tokens par seconde | Taille, qualité et vitesse sont un compromis. Et les données ne quittent pas la machine |
| 14 | **Ton banc d'essai** : 20 tâches de dev soumises à Claude et à 2 modèles locaux | **Evals** : jeu de tests, critères, mesure de la qualité, de la latence et du coût ; limites du LLM-juge | Choisir un modèle se mesure. Les classements publics ne remplacent pas tes propres tests |
| 15 | **Une recherche intelligente dans tes notes** Level Up | **Embeddings** (avec un modèle local), similarité cosinus, base vectorielle, découpage des documents | Un texte devient un vecteur : « proche en sens » devient « proche en distance » |
| 16 | **Un assistant qui répond à partir d'une documentation** fictive, avec ses sources | **RAG** : recherche puis génération, citations, évaluation de la recherche, réduction des hallucinations | Ancrer une réponse dans des sources vérifiables plutôt que dans la mémoire du modèle |
| 17 | **Ton agent maison**, avec un modèle local | La **boucle agentique codée de zéro** : appel d'outils via une API compatible, outils (lire un fichier, lancer des tests), limites et garde-fous, comparaison avec Claude Code | Un agent, c'est un modèle, des outils et une boucle. La qualité vient surtout de la vérification |
| 18 | **Voir et entendre** : transcrire tes notes vocales, décrire une capture d'écran, détecter des objets sur une vidéo comme dans Vigie | **Multimodal** en local : reconnaissance vocale, modèles de vision, détection d'objets (modèle au format ONNX) | Des modèles spécialisés valent souvent mieux qu'un modèle généraliste |
| 19 | **Attaquer pour défendre** : piéger ton propre RAG et ton agent | **Injection de prompt** (directe et indirecte), fuite de données, *OWASP Top 10 for LLM Applications* ; licences et provenance des modèles ; ce que l'*AI Act* et le RGPD changent pour un développeur | Tout texte lu par un modèle est une entrée non fiable |
| 20 | *(Optionnel, selon ton matériel)* **Personnaliser un modèle** | **Fine-tuning** léger (LoRA) sur un petit modèle, et surtout **quand ne pas le faire** (prompt, puis RAG, puis fine-tuning) | On essaie toujours la solution la plus simple d'abord |
| 21 | **Carnet d'idées** : projets libres (bot Discord, assistant cuisine, domotique, jeu avec des personnages pilotés par un modèle local…) | Tout ce qui précède, combiné | — |

**Ce qui revient dans tous les projets** :
- **Relecture critique** : chaque projet comporte un défi « trouve ce que l'IA a raté ».
- **Confidentialité** : aucun secret dans un prompt, et un hook de protection dès le projet 6.
- **Savoir s'arrêter** : quand il est plus rapide ou plus formateur de coder soi-même.
- **Ressources** : les limites d'usage de ton abonnement en partie A, la mémoire et le processeur de ta machine en
  partie B.

> **Modèles locaux et travail** : un modèle local garde les données sur la machine, ce qui en fait une piste
> sérieuse pour des données confidentielles. Mais au travail, **la règle de l'entreprise prime** : on n'utilise
> aucun outil d'IA, local ou non, sur du code ou des données de l'entreprise sans son accord.

### 6.5 Validation sans API
**Décision validée** : la plateforme n'utilise pas l'API Claude. La correction se fait automatiquement quand c'est
possible, sinon tant pis.

| Ce qu'on vérifie | Comment, sans IA |
|---|---|
| Fichiers de configuration (CLAUDE.md, `SKILL.md`, `settings.json`, hooks) | Validation de structure et de schéma, taille raisonnable, champs obligatoires |
| Hooks | On leur envoie des **événements simulés** (du JSON sur l'entrée standard) et on vérifie leur décision : `.env` bloqué, le reste autorisé |
| Scripts d'automatisation (`claude -p`) | On les exécute avec un **faux `claude`** qui renvoie une réponse fixe. On teste ainsi la logique du script sans appeler l'IA |
| Projets avec un modèle local (partie B) | Même principe avec un **faux serveur de modèle** qui imite l'API du serveur local et renvoie des réponses fixes. Pour le RAG et les embeddings, on vérifie la recherche (les bons documents remontent) avec des vecteurs précalculés |
| Serveur MCP | Un client de test appelle les outils et vérifie les réponses |
| Le projet lui-même | Une **checklist de démonstration** (« le jeu sauvegarde et recharge une partie »), cochée par toi |
| Qualité d'un prompt, pertinence d'un CLAUDE.md | Non automatisable : une courte grille d'auto-évaluation |

---

## 7. Ce qui fait un bon développeur

- **Preuve** : l'étude de Microsoft *What makes a great software engineer?* (Li, Ko & Zhu, 2015) retient quatre
  dimensions : écrire du bon code, **s'adapter et apprendre**, **décider de façon éclairée** et **faire
  progresser les autres**. La curiosité et la capacité à demander de l'aide ressortent nettement.
- **Dans la plateforme : un module « Métier de développeur »**, intégré aux tickets :
  - **Comprendre et découper un ticket** : reformuler, lister les inconnues, découper en tâches et écrire des
    critères d'acceptation en Gherkin. La réponse est comparée à un découpage de référence.
  - **Estimer** : donner des fourchettes plutôt qu'un chiffre unique et tenir compte du cône d'incertitude
    (McConnell, *Software Estimation*, 2006). Un **journal de calibration** compare l'estimé au réel.
  - **Communiquer** : rédiger un message de blocage efficace (contexte, ce qui a été essayé, question précise),
    un message de commit et une description de MR.
  - **Documenter** : le cadre **Diátaxis** (tutoriel, guide, référence, explication) et les ADR.
  - **Demander de l'aide au bon moment** : une règle simple, comme 30 minutes bloqué, puis on formule le problème
    par écrit (souvent, ça le résout), puis on demande.

---

## 8. L'architecture pédagogique qui en découle

```
┌──────────────────────────────────────────────────────────────────────────┐
│ PARCOURS 1 — « Du ticket à la prod »  (4 applis fictives)                │
│ Saisons = tickets de difficulté croissante ; chaque notion arrive là où  │
│ elle sert. Chaque saison contient un « moment Claude ».                  │
├──────────────────────────────────────────────────────────────────────────┤
│ PARCOURS 2 — « IA, pour le plaisir » : Claude, puis au-delà (21 projets) │
├──────────────────────────────────────────────────────────────────────────┤
│ PRATIQUE QUOTIDIENNE : file de révision espacée · Gym algo · SQL du jour │
├──────────────────────────────────────────────────────────────────────────┤
│ RÉFÉRENTIEL : fiches par notion · carte de compétences · journal         │
└──────────────────────────────────────────────────────────────────────────┘
```

### 8.1 Des contextes variés (décision validée)
Les problèmes ne se limitent pas à la gestion de véhicules. C'est aussi ce que recommande la recherche : on transfère
mieux une méthode quand on l'a rencontrée sous **plusieurs habillages différents**, car on en extrait le principe
plutôt que le contexte (Gick & Holyoak, 1983 ; Barnett & Ceci, 2002).

**Quatre applications fictives** servent de bases de code au parcours principal :

| Application | Domaine | Ce qu'elle fait travailler en particulier |
|---|---|---|
| **FlottO** | Gestion de flotte : véhicules, lignes télécom, amendes, baux immobiliers | Un contexte professionnel courant : legacy de style ZF1, multi-tenant, métier (TCO, fiscalité, contrats) |
| **Vigie** | Télésurveillance par caméras avec détection d'objets, dans un système fictif : caméras regroupées en zones, objets à détecter par caméra (casque, gilet, téléphone, trottinette…), règles horaires, événements, alertes, administration multi-clients | Intervalles de temps (règles qui se chevauchent, y compris après minuit), flux d'événements et alertes en moins d'une minute, isolation stricte entre clients, journal d'accès, RGPD (conservation de 7 jours, aucune identification de personne), secrets des flux vidéo |
| **Scène** | Billetterie de concerts et de spectacles | Transactions, réservations concurrentes, paiements, sécurité, e-mails asynchrones |
| **Arène** | Tournois de jeux et de sport amateur | Algorithmes (classements, appariements, statistiques), performance, graphiques |

**Le Gym, le SQL du jour et les révisions** piochent dans des domaines plus variés encore : musique, finance
personnelle, logistique, réseaux sociaux, santé, météo, jeux, et des problèmes abstraits classiques.

**Répartition visée** : environ 50 % de FlottO et Vigie dans le parcours principal et environ 20 % dans la pratique quotidienne. En révision, une notion revient de préférence **dans un autre contexte** que
la fois précédente.

### 8.2 Esquisse des saisons du parcours 1

| Saison | Ticket (fictif) | Appli | Notions introduites | Moment Claude |
|---|---|---|---|---|
| 1. Premiers pas | « Afficher le classement d'un tournoi » | Arène | Lire un ticket, Git, Docker Compose, PHP 8.3 moderne, lire du code, premier test PHPUnit | Explorer une base de code inconnue avec Claude, en mode Learning |
| 2. Les données | « Liste des amendes non payées par conducteur » | FlottO | SELECT, JOIN, GROUP BY, PDO et requêtes préparées, injection SQL | Faire expliquer une requête, puis la vérifier soi-même |
| 3. Algorithmes | « Détecter les règles horaires qui se chevauchent sur une caméra » | Vigie | Complexité, tableaux PHP, hachage, tri, intervalles | Comparer sa solution à celle de Claude et analyser leur complexité |
| 4. Le legacy | « Corriger le calcul du TCO dans un vieux contrôleur » | FlottO | Style ZF1, Doctrine 1, tests de caractérisation, refactoring, Xdebug | Claude écrit des tests de caractérisation, tu les audites |
| 5. Objets et conception | « Ajouter un tarif réduit et un abonnement » | Scène | POO, SOLID, patterns, DI Symfony câblée à la main, erreurs et exceptions | Plan mode : faire proposer deux conceptions et les critiquer |
| 6. Performance des données | « La page des statistiques joueurs est lente » | Arène | Index, EXPLAIN, N+1, transactions, isolation, MySQL 5.7 vs 8.0 | Claude analyse un EXPLAIN, tu valides par la mesure |
| 7. Architecture | « Extraire le domaine *Amendes* en module » | FlottO | Hexagonale, Ports, DTO, DDD, Deptrac, monolithe modulaire, multi-tenant | Un sous-agent d'audit des dépendances |
| 8. Sécurité | « Un client peut voir les billets d'un autre » | Scène | OWASP Top 10 (2025), OAuth2/OIDC avec Keycloak, autorisations, Vault, CSP | Un hook qui bloque les secrets, une revue de sécurité assistée |
| 9. Écosystème | « Envoyer l'alerte en moins d'une minute, une seule fois » | Vigie | RabbitMQ, Elasticsearch, cache, Unleash, Monolog et ELK, observabilité | Faire générer un consommateur, puis le tester en conditions d'échec |
| 10. Front | « Graphique d'évolution du classement » | Arène | JavaScript, lecture de MooTools, SASS, Webpack, Highcharts, accessibilité, CSP sans inline | Un audit d'accessibilité assisté |
| 11. Livrer | « Migration de schéma + MR complète » | FlottO | Phinx, Behat, GitLab CI, rebase, conflits, revue de MR, métier (baux, fiscalité) | `claude -p` dans la CI |
| 12. Projet final | 4 « tickets blancs » chronométrés, un par application | Les 4 | Tout | Libre, mais journalisé |

> Chaque ticket a sa fiche « contexte métier » de 2 minutes : le métier de la flotte (contrats de location,
> kilométrage, amendes, TCO, fiscalité, baux), celui de la vidéo (statuts d'une caméra, enregistrement continu ou
> sur événement, durée de conservation limitée, information des personnes filmées), de la billetterie ou des
> tournois.

---

## 9. Fonctionnalités, dont mes initiatives

| Fonctionnalité | Priorité | Justification |
|---|---|---|
| Exécution et correction automatiques PHP et SQL en bac à sable | **MVP** | Cœur du produit |
| Aucune réponse pendant un challenge : solution commentée seulement après réussite, aides d'orientation optionnelles et désactivées par défaut | **MVP** | 2.7 |
| Comptes et sauvegarde de la progression | **MVP** | Demandé |
| Carte de compétences avec états de maîtrise | **MVP** | 2.8 |
| File de révision espacée (FSRS) | **MVP** | 2.2 |
| Exercices « prédire la sortie » et Parsons | MVP | 2.4, 2.9 |
| SQL exécuté sur un **vrai MySQL 5.7**, avec bascule 8.0 pour comparer | MVP | Fidélité à ton environnement |
| Legacy Lab (tests cachés et mutations) | V2 | 4.2 |
| Gym algo avec tests de performance | V2 | 3 |
| Parcours IA : vérificateurs locaux (configuration, hooks simulés, faux `claude`) et galerie de projets | V2 | 6 |
| MR simulées pour la revue de code | V2 | 4.6 |
| **Journal de calibration** (estimé contre réel, avec et sans IA) | V2 | METR, estimation |
| **Tickets blancs** chronométrés (évaluation du critère de réussite) | V3 | Ton critère de réussite |
| **Référentiel** et recherche plein texte | V2 | 1.2 |
| **Kit de transfert** : CLAUDE.md, skills, hooks et commandes produits pendant le parcours, exportables vers ton poste de travail | V3 | Réutiliser ce que tu as appris en entreprise, sans données réelles |
| Mode hors-ligne et thème sombre | V3 | Confort |

---

## 10. Comment on saura que ça marche

- **Rétention** : taux de réussite *sans indice* d'une notion à J+7 et J+30. C'est l'indicateur principal.
- **Autonomie** : temps passé bloqué et nombre de challenges mis de côté, qui doivent baisser.
- **Transfert** : temps et qualité sur les tickets blancs, mesurés en début et en fin de parcours.
- **Calibration** : écart entre estimation et réalité.
- **Usage de l'IA** : part des tâches où tu as vérifié le résultat (tests, lecture), et non simplement accepté.

---

## 11. Sources

**Sciences de l'apprentissage**
- Dunlosky, Rawson, Marsh, Nathan & Willingham (2013). *Improving Students' Learning With Effective Learning Techniques*. Psychological Science in the Public Interest. https://doi.org/10.1177/1529100612453266
- Roediger & Karpicke (2006). *Test-Enhanced Learning*. Psychological Science.
- Cepeda et al. (2006). *Distributed practice in verbal recall tasks: A review and quantitative synthesis*. Psychological Bulletin.
- Rohrer & Taylor (2007). *The shuffling of mathematics problems improves learning*. Instructional Science.
- Kalyuga, Ayres, Chandler & Sweller (2003). *The Expertise Reversal Effect*. Educational Psychologist.
- Renkl & Atkinson (2003). *Structuring the transition from example study to problem solving*. Educational Psychologist.
- Ericson, Denny, Prather et al. (2022). *Parsons Problems and Beyond* (ITiCSE Working Group). https://acris.aalto.fi/ws/portalfiles/portal/131069230/Parsons_Problems_and_Beyond_-_Systematic_Literature_Review_and_Empirical_Study_Designs_.pdf
- Gick & Holyoak (1983). *Schema induction and analogical transfer*. Cognitive Psychology. Barnett & Ceci (2002). *When and where do we apply what we learn? A taxonomy for far transfer*. Psychological Bulletin.
- Sinha & Kapur (2021). *When Problem Solving Followed by Instruction Works: Evidence for Productive Failure*. Review of Educational Research. https://doi.org/10.3102/00346543211019105
- Hattie & Timperley (2007). *The Power of Feedback*. Review of Educational Research.
- Bloom (1984). *The 2 Sigma Problem*. Educational Researcher.
- Macnamara, Hambrick & Oswald (2014). *Deliberate Practice and Performance*. Psychological Science. https://www.psychologie.uzh.ch/dam/jcr:658d39fe-2f4b-467f-9ae2-ffeb25caf2b6/McNamara.PsychSci.25.2014.pdf
- Ericsson & Harwell (2019). Réponse à Macnamara. Frontiers in Psychology. https://pmc.ncbi.nlm.nih.gov/articles/pmid/31708836
- Sentance, Waite & Kallia (2019). *Teaching computer programming with PRIMM*. Computer Science Education.
- Chi et al. (1989). *Self-explanations*. Cognitive Science.
- Deci & Ryan, théorie de l'autodétermination ; Hamari, Koivisto & Sarsa (2014). *Does Gamification Work?* HICSS.
- FSRS, algorithme de répétition espacée open source : https://github.com/open-spaced-repetition

**Génie logiciel**
- Xia et al. (2018). *Measuring Program Comprehension: A Large-Scale Field Study with Professionals*. IEEE TSE.
- Bacchelli & Bird (2013). *Expectations, Outcomes, and Challenges of Modern Code Review*. ICSE. https://www.microsoft.com/en-us/research/publication/expectations-outcomes-and-challenges-of-modern-code-review/
- Sadowski et al. (2018). *Modern Code Review: A Case Study at Google*. ICSE-SEIP. https://research.google/pubs/modern-code-review-a-case-study-at-google/
- Rafique & Mišić (2013). *The Effects of Test-Driven Development on External Quality and Productivity: A Meta-Analysis*. IEEE TSE.
- Li, Ko & Zhu (2015). *What Makes a Great Software Engineer?* ICSE.
- Forsgren, Humble & Kim (2018). *Accelerate*. Rapport DORA 2025 : https://dora.dev/dora-report-2025/
- Feathers (2004). *Working Effectively with Legacy Code*. Fowler (2018). *Refactoring*, 2ᵉ éd. Ousterhout (2018). *A Philosophy of Software Design*. Evans (2003). *Domain-Driven Design*. Cockburn (2005). *Hexagonal Architecture*. Pólya (1945). *How to Solve It*. Skiena. *The Algorithm Design Manual*. McConnell (2006). *Software Estimation*. Zeller. *Why Programs Fail*. Diátaxis : https://diataxis.fr

**IA et Claude**
- Anthropic (janv. 2026). *How AI assistance impacts the formation of coding skills*. https://www.anthropic.com/research/AI-assistance-coding-skills — préprint : https://arxiv.org/abs/2601.20245
- METR (2025). *Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity*. https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/ — mise à jour de février 2026 : https://metr.org/blog/2026-02-24-uplift-update/
- Anthropic (2025). *Anthropic Education Report: How university students use Claude*. https://www.anthropic.com/news/anthropic-education-report-how-university-students-use-claude
- Claude Academy : https://academy.claude.com/courses — Claude Code 101 : https://academy.claude.com/courses/claude-code-101
- Cours Anthropic (GitHub, archivé) : https://github.com/anthropics/courses
- Documentation de Claude Code : https://code.claude.com/docs — styles de sortie (dont Learning) : https://code.claude.com/docs/en/output-styles
- Anthropic Engineering : https://www.anthropic.com/engineering — notamment https://www.anthropic.com/engineering/building-effective-agents, https://www.anthropic.com/engineering/writing-tools-for-agents, https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents

---

## 12. Décisions

**Validées** :
1. Les 12 principes et leur traduction. La règle « sans IA » vaut pour tout sauf le parcours IA. Les moments
   Claude du parcours principal ne viennent qu'après réussite sans IA.
2. Aucune réponse pendant un challenge (section 2.7).
3. Un parcours principal en progression unique, la pratique quotidienne et le référentiel.
4. Un parcours IA de loisir, en progression continue, sur les outils les plus récents : d'abord Claude à 200 %,
   puis les modèles locaux et les autres concepts clés (section 6).
5. Pas d'API Claude dans la plateforme. La correction est automatique quand c'est possible, sinon tant pis.
6. Le nom de la plateforme, « Level Up », et des contextes variés : quatre applications fictives (FlottO,
   Vigie, Scène, Arène) et des domaines variés en pratique quotidienne (section 8.1).
7. La progression en 21 projets du parcours IA (section 6.4).
8. Un objectif final mesurable, le niveau 5 « crack », avec 5 niveaux, des épreuves de passage et des preuves
   terrain : voir le [référentiel de compétences](referentiel-competences.md).
