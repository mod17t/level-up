# Phase 2 — Conception UML

> Livrable de la phase 2 du projet **Level Up**.
> Objectif : modéliser l'application avant de choisir une technologie, en partant des décisions validées en phase 1.
> Date : 1er décembre 2026.

---

## 0. Démarche

### 0.1 Un diagramme = une question
Je n'ai retenu que les diagrammes qui répondent à une question utile pour construire la plateforme.

| Diagramme | La question à laquelle il répond | Pourquoi il est utile ici |
|---|---|---|
| **Cas d'utilisation** | Que peut-on faire avec la plateforme, et qui le fait ? | Fixe le périmètre fonctionnel et met en évidence les règles validées (aucune réponse pendant un challenge, aides désactivées par défaut) |
| **Classes (modèle du domaine)** | Quels sont les concepts et leurs relations ? | C'est le cœur : contenu, progression, correction. Il sert de base au code et à la base de données |
| **États** | Comment évoluent un challenge et la maîtrise d'une notion ? | Les règles « solution seulement après réussite » et « acquis / ancré » sont des **machines à états**. Les dessiner évite les cas oubliés |
| **Séquence** | Que se passe-t-il, dans l'ordre, quand je soumets du code ? | La soumission traverse 5 composants (interface, progression, correction, bac à sable, révision). C'est le flux le plus critique |
| **Activité** | Comment se déroule une étape du parcours ? | La progression est **adaptative** (paliers sautés, défi avant le cours). Les branches doivent être explicites |
| **Composants (paquetages)** | Comment découper le code en modules, et qui dépend de qui ? | Level Up sera un **monolithe modulaire**. Ce diagramme devient la configuration des règles de dépendances vérifiées en CI |
| **Entité-association** | Quelles tables pour stocker ta progression ? | La modélisation de base de données fait partie de ce que tu dois apprendre. C'est le pont entre le modèle du domaine et le SQL |

**Diagrammes écartés** :
- **Déploiement** : il dépend de la stack, il viendra en phase 4.
- **Objets, communication, timing** : ils n'apportent rien de plus que les diagrammes de classes et de séquence
  pour ce projet.

### 0.2 Notation
Les diagrammes sont écrits en **Mermaid** : c'est du texte versionné avec le code, lisible dans une revue de merge
request et affiché directement par GitHub. Ce choix ne présage pas de la stack.

### 0.3 Langue
Le **code sera en anglais**, comme le veulent les conventions PHP et la plupart des équipes. L'**interface et la
documentation seront en français**. Le glossaire ci-dessous fait le lien entre les deux. C'est le *langage
omniprésent* du DDD : un même mot désigne la même chose dans les conversations, les documents et le code.

---

## 1. Glossaire

| Terme (interface) | Nom dans le code | Définition |
|---|---|---|
| Parcours | `Track` | Une progression complète. Il y en a deux : **principal** (« Du ticket à la prod ») et **IA** (loisir : Claude, puis modèles locaux) |
| Saison | `Season` | Un grand chapitre d'un parcours |
| Étape | `Step` | Un **ticket** dans le parcours principal, un **projet** dans le parcours IA |
| Notion | `Concept` | Une unité de savoir (« jointure externe », « hook PreToolUse »…). C'est l'unité de maîtrise et de révision |
| Fiche | `ConceptSheet` | Le texte de référence d'une notion, toujours consultable |
| Exercice | `Exercise` | Un contenu à résoudre, avec ses tests et sa solution commentée |
| Palier | `ScaffoldLevel` | Le niveau d'aide d'un exercice : exemple commenté, complétion ou Parsons, libre, ticket |
| Challenge | `Challenge` | **Ton** travail sur un exercice, avec son état : en cours, mis de côté, réussi |
| Tentative | `Attempt` | Une soumission et son résultat |
| Correcteur | `Grader` | Ce qui vérifie une tentative : tests PHP, résultat SQL, ordre de lignes, règles d'architecture… |
| Aide d'orientation | `OrientationAid` | Une question qui oriente, sans code ni solution. Désactivée par défaut |
| Maîtrise | `ConceptMastery` | Ton niveau sur une notion : découverte, pratiquée, acquise, ancrée |
| Carte de révision | `ReviewCard` | Ce qui planifie la révision espacée d'une notion (algorithme FSRS) |
| Politique IA | `AiPolicy` | Ce qu'un exercice autorise : sans IA, moment Claude, parcours IA (Claude et modèles locaux) |
| Galerie | `Showcase` | Tes projets Claude : captures, notes, checklist |
| Journal de calibration | `CalibrationEntry` | Une estimation de durée comparée au temps réel |

---

## 2. Cas d'utilisation

```mermaid
flowchart LR
    A(["👤 Apprenant"])
    AU(["✍️ Auteur de contenu"])
    SB(["⚙️ Bac à sable<br/>(système externe)"])

    subgraph Compte
        UC1([Créer un compte / se connecter])
        UC2([Régler ses préférences<br/>aides d'orientation, thème])
    end

    subgraph Apprendre["Apprendre (règle : sans IA)"]
        UC3([Suivre le parcours principal])
        UC4([Lire une fiche de notion])
        UC5([Résoudre un challenge])
        UC6([Soumettre une tentative])
        UC7([Utiliser une aide d'orientation])
        UC8([Mettre un challenge de côté / le reprendre])
        UC9([Lire la solution commentée])
        UC10([Expliquer sa solution : « pourquoi ? »])
    end

    subgraph Pratiquer["S'entraîner (règle : sans IA)"]
        UC11([Faire la révision du jour])
        UC12([Gym algo])
        UC13([SQL du jour])
    end

    subgraph Suivre
        UC14([Consulter la carte de compétences])
        UC15([Tenir le journal de calibration])
    end

    subgraph Claude["Parcours IA (loisir)"]
        UC16([Suivre un projet])
        UC17([Déposer ses fichiers et lancer les vérificateurs])
        UC18([Cocher la checklist de démonstration])
        UC19([Ajouter le projet à la galerie])
    end

    subgraph Contenu
        UC20([Publier du contenu])
        UC21([Valider le contenu automatiquement])
    end

    A --- UC1 & UC2 & UC3 & UC4 & UC5 & UC11 & UC12 & UC13 & UC14 & UC15 & UC16 & UC18 & UC19
    UC5 -. include .-> UC6
    UC7 -. "extend<br/>si activée" .-> UC5
    UC8 -. extend .-> UC5
    UC9 -. "extend<br/>seulement après réussite" .-> UC5
    UC10 -. "extend<br/>après réussite" .-> UC5
    UC11 -. include .-> UC6
    UC12 -. include .-> UC6
    UC13 -. include .-> UC6
    UC16 -. include .-> UC17
    UC6 --- SB
    UC17 --- SB
    AU --- UC20
    UC20 -. include .-> UC21
    UC21 --- SB
```

**À retenir** :
- **Lire la solution commentée** n'*étend* « Résoudre un challenge » **qu'après réussite**. Aucun chemin ne mène à
  la solution pendant le challenge.
- **Valider le contenu automatiquement** est une initiative de ma part : chaque exercice publié doit avoir une
  solution de référence qui **passe ses propres tests** dans le bac à sable. Sinon, la publication est refusée.
  Ça évite les exercices impossibles ou faux.
- **L'auteur de contenu**, c'est moi en phase 5, et toi si tu veux ajouter des exercices.
- **La règle « sans IA »** ne peut pas être imposée techniquement : c'est un engagement. La plateforme rappelle
  la politique IA de chaque exercice, et un exercice du parcours principal n'a jamais de « moment Claude » tant
  que ses notions ne sont pas acquises sans IA.

---

## 3. Modèle du domaine

Le domaine se découpe en trois sous-domaines, dessinés séparément pour rester lisibles :
1. **le catalogue**, c'est-à-dire le contenu, qui est le même pour tout le monde ;
2. **la progression**, c'est-à-dire ton état à toi ;
3. **la correction**.

### 3.1 Catalogue (contenu)

```mermaid
classDiagram
    direction TB

    class Track {
        +slug: string
        +title: string
        +kind: TrackKind
    }
    class Season {
        +slug: string
        +title: string
        +position: int
    }
    class Step {
        <<abstract>>
        +slug: string
        +title: string
        +position: int
    }
    class TicketStep {
        +ticketText: string
        +acceptanceCriteria: string[]
    }
    class AiProjectStep {
        +gesture: string
        +durableIdea: string
        +verifiedAt: date
        +claudeCodeVersion: string
    }
    class BusinessContext {
        +title: string
        +body: markdown
    }
    class Concept {
        +slug: string
        +title: string
        +kind: ConceptKind
    }
    class ConceptSheet {
        +body: markdown
        +readingMinutes: int
    }
    class Exercise {
        <<abstract>>
        +slug: string
        +title: string
        +statement: markdown
        +scaffold: ScaffoldLevel
        +aiPolicy: AiPolicy
        +domain: string
        +contentVersion: string
    }
    class CodeExercise {
        +language: Language
        +starterCode: string
    }
    class SqlExercise {
        +schemaFixture: string
        +engines: SqlEngine[]
    }
    class PredictOutputExercise {
        +code: string
    }
    class ParsonsExercise {
        +lines: string[]
        +distractors: string[]
    }
    class RefactoringExercise {
        +legacyCode: string
    }
    class ArchitectureExercise {
        +rules: string
    }
    class ReviewExercise {
        +diff: string
    }
    class AiProjectExercise {
        +expectedFiles: string[]
    }
    class TestCase {
        +name: string
        +hidden: bool
        +failureMessage: string
        +timeLimitMs: int
    }
    class Solution {
        +code: string
        +commentary: markdown
        +complexity: string
    }
    class OrientationAid {
        +position: int
        +question: string
    }
    class DemoChecklistItem {
        +label: string
    }

    class TrackKind {
        <<enumeration>>
        MAIN
        AI
    }
    class ScaffoldLevel {
        <<enumeration>>
        WORKED_EXAMPLE
        COMPLETION
        FREE
        TICKET
    }
    class AiPolicy {
        <<enumeration>>
        NO_AI
        CLAUDE_MOMENT
        AI_TRACK
    }
    class ConceptKind {
        <<enumeration>>
        PROCEDURAL
        CONCEPTUAL
    }

    Track "1" *-- "1..*" Season : contient
    Season "1" *-- "1..*" Step : contient
    Step <|-- TicketStep
    Step <|-- AiProjectStep
    TicketStep "0..*" --> "0..1" BusinessContext : s'appuie sur
    Step "1" o-- "1..*" Exercise : propose
    Step "0..*" --> "0..*" Concept : introduit
    Exercise "0..*" --> "1..*" Concept : fait pratiquer
    Concept "1" *-- "1" ConceptSheet
    Concept "0..*" --> "0..*" Concept : prérequis recommandé
    Exercise <|-- CodeExercise
    Exercise <|-- SqlExercise
    Exercise <|-- PredictOutputExercise
    Exercise <|-- ParsonsExercise
    Exercise <|-- RefactoringExercise
    Exercise <|-- ArchitectureExercise
    Exercise <|-- ReviewExercise
    Exercise <|-- AiProjectExercise
    Exercise "1" *-- "1..*" TestCase
    Exercise "1" *-- "1" Solution
    Exercise "1" *-- "0..3" OrientationAid
    AiProjectStep "1" *-- "1..*" DemoChecklistItem
```

**Choix de modélisation** :
- **`Concept` est séparé de `Step`** : une notion est *introduite* dans une étape mais *pratiquée* dans beaucoup
  d'exercices. C'est ce qui permet d'introduire chaque notion au bon moment tout en la révisant ailleurs (le
  « filet » de la phase 1).
- **`ConceptKind`** décide de l'ordre d'une étape : une notion *procédurale* commence par un exemple, une notion
  *conceptuelle* par un défi exploratoire (principes 2.4 et 2.5).
- **`Exercise` est abstrait, avec 8 sous-types** : chacun a ses données propres (du SQL a un jeu de données, un
  Parsons a des lignes). Le polymorphisme se retrouve côté correction (section 3.3).
- **`TestCase.hidden`** : les tests du Legacy Lab et les gros jeux de données de performance sont cachés. On
  affiche leur message d'échec, jamais leur code.
- **`AiProjectStep`** porte la distinction validée entre `gesture` (le geste, qui change vite) et
  `durableIdea` (ce qui reste), ainsi que la date et la version de vérification.
- **`domain`** indique le contexte de l'exercice : une des quatre applications (FlottO, Vigie, Scène, Arène) ou un domaine
  de la pratique quotidienne (musique, finance, abstrait…). Il sert à varier les contextes en révision (R6).
- **`contentVersion`** est un hash du contenu de l'exercice, enregistré avec chaque tentative. Si un exercice est
  corrigé plus tard, on sait sur quelle version tu avais travaillé.
- **`OrientationAid` est limitée à 3** et ne contient que du texte de question, jamais de code. C'est la règle
  validée.

### 3.2 Progression (ton état)

```mermaid
classDiagram
    direction TB

    class Learner {
        +id: uuid
        +email: string
        +passwordHash: string
        +createdAt: datetime
    }
    class Settings {
        +orientationAidsEnabled: bool = false
        +dailyReviewMinutes: int = 15
        +theme: Theme
    }
    class Challenge {
        +exerciseSlug: string
        +state: ChallengeState
        +startedAt: datetime
        +succeededAt: datetime
        +timeSpentSeconds: int
        +start()
        +park()
        +resume()
        +recordAttempt(Attempt)
        +canSeeSolution() bool
        +useAid(position) OrientationAid
    }
    class Attempt {
        +id: uuid
        +submittedAt: datetime
        +code: string
        +contentVersion: string
        +passed: bool
        +durationMs: int
    }
    class TestOutcome {
        +testName: string
        +passed: bool
        +message: string
    }
    class AidUsage {
        +aidPosition: int
        +usedAt: datetime
    }
    class SelfExplanation {
        +answer: text
        +writtenAt: datetime
    }
    class ConceptMastery {
        +conceptSlug: string
        +state: MasteryState
        +acquiredAt: datetime
        +onSuccess(withAid, scaffold, inReview)
        +onFailureInReview()
    }
    class ReviewCard {
        +conceptSlug: string
        +stability: float
        +difficulty: float
        +due: datetime
        +reps: int
        +lapses: int
        +lastExerciseSlug: string
        +schedule(Rating)
    }
    class ReviewLog {
        +reviewedAt: datetime
        +rating: Rating
        +exerciseSlug: string
    }
    class CalibrationEntry {
        +label: string
        +context: CalibrationContext
        +estimateLowMinutes: int
        +estimateHighMinutes: int
        +actualMinutes: int
        +aiUsed: bool
    }
    class ShowcaseEntry {
        +projectSlug: string
        +notes: markdown
        +screenshots: string[]
        +publishedAt: datetime
    }
    class ChecklistCheck {
        +itemLabel: string
        +checkedAt: datetime
    }

    class ChallengeState {
        <<enumeration>>
        NOT_STARTED
        IN_PROGRESS
        PARKED
        SUCCEEDED
    }
    class MasteryState {
        <<enumeration>>
        UNSEEN
        DISCOVERED
        PRACTICED
        ACQUIRED
        ANCHORED
    }
    class Rating {
        <<enumeration>>
        AGAIN
        HARD
        GOOD
        EASY
    }

    Learner "1" *-- "1" Settings
    Learner "1" *-- "0..*" Challenge
    Challenge "1" *-- "0..*" Attempt
    Attempt "1" *-- "1..*" TestOutcome
    Challenge "1" *-- "0..3" AidUsage
    Challenge "1" *-- "0..1" SelfExplanation
    Learner "1" *-- "0..*" ConceptMastery
    Learner "1" *-- "0..*" ReviewCard
    ReviewCard "1" *-- "0..*" ReviewLog
    Learner "1" *-- "0..*" CalibrationEntry
    Learner "1" *-- "0..*" ShowcaseEntry
    ShowcaseEntry "1" *-- "0..*" ChecklistCheck
```

**Les règles métier (invariants)**, à garantir dans le code et à couvrir par des tests :

| # | Règle | Où elle vit |
|---|---|---|
| R1 | La solution commentée n'est visible que si le challenge est `SUCCEEDED` | `Challenge.canSeeSolution()` |
| R2 | Une aide d'orientation n'est utilisable que si `orientationAidsEnabled` est vrai, et chaque usage est enregistré | `Challenge.useAid()` |
| R3 | Un succès **avec aide** ne rend jamais une notion `ACQUIRED` | `ConceptMastery.onSuccess()` |
| R4 | Une notion devient `ANCHORED` seulement après un succès sans aide en **révision**, au moins 7 jours après son acquisition | `ConceptMastery.onSuccess()` |
| R5 | La note FSRS est **déduite automatiquement** du résultat : échec → `AGAIN`, succès avec aide → `HARD`, succès → `GOOD`, succès rapide → `EASY`. Tu n'as rien à t'auto-attribuer | `ReviewCard.schedule()` |
| R6 | En révision, on ne te redonne pas le même exercice que la dernière fois pour une notion, et on préfère un **autre domaine** (billetterie après flotte, par exemple), s'il en existe un | `ReviewCard.lastExerciseSlug` et `Exercise.domain` |
| R7 | Mettre un challenge de côté ne révèle rien et l'ajoute à ta file de révision | `Challenge.park()` |
| R8 | Le parcours IA ne crée ni `ConceptMastery` ni `ReviewCard` : c'est un loisir, il n'est pas évalué | Service de progression |

**Choix de modélisation** :
- **`Challenge` est un agrégat** au sens du DDD : les tentatives, les aides utilisées et l'explication n'existent
  qu'à travers lui. Les règles R1, R2 et R7 sont donc garanties à un seul endroit.
- **La progression référence le contenu par son `slug`**, pas par une clé étrangère. Le contenu et ton état
  évoluent séparément : on peut republier le catalogue sans toucher à ta progression.
- **`CalibrationContext`** distingue un ticket de la plateforme d'un **ticket réel** saisi à la main. C'est là que
  le champ `aiUsed` a du sens : il mesure ton usage de l'IA au travail. Le texte du ticket n'est jamais stocké,
  seulement un libellé que tu choisis, pour respecter la confidentialité.

### 3.3 Correction

```mermaid
classDiagram
    direction LR

    class GradingRequest {
        +exerciseSlug: string
        +contentVersion: string
        +submission: string
        +mode: GradingMode
    }
    class GradingResult {
        +passed: bool
        +outcomes: TestOutcome[]
        +durationMs: int
        +sandboxError: string
    }
    class Grader {
        <<interface>>
        +supports(Exercise) bool
        +grade(GradingRequest) GradingResult
    }
    class GraderRegistry {
        +for(Exercise) Grader
    }
    class Sandbox {
        <<interface>>
        +run(image, files, command, limits) RunOutput
    }
    class RunLimits {
        +timeoutMs: int
        +memoryMb: int
        +network: bool = false
    }
    class PhpTestGrader
    class SqlResultGrader
    class OutputGrader
    class ParsonsGrader
    class RefactoringGrader
    class ArchitectureGrader
    class ReviewIssuesGrader
    class AiProjectGrader

    GraderRegistry o-- "1..*" Grader
    Grader <|.. PhpTestGrader
    Grader <|.. SqlResultGrader
    Grader <|.. OutputGrader
    Grader <|.. ParsonsGrader
    Grader <|.. RefactoringGrader
    Grader <|.. ArchitectureGrader
    Grader <|.. ReviewIssuesGrader
    Grader <|.. AiProjectGrader
    PhpTestGrader ..> Sandbox
    SqlResultGrader ..> Sandbox
    OutputGrader ..> Sandbox
    RefactoringGrader ..> Sandbox
    ArchitectureGrader ..> Sandbox
    AiProjectGrader ..> Sandbox
    Sandbox ..> RunLimits
    Grader ..> GradingRequest
    Grader ..> GradingResult
```

| Correcteur | Ce qu'il vérifie |
|---|---|
| `PhpTestGrader` | Code PHP et algo : tests PHPUnit, dont les tests cachés et les tests de performance |
| `SqlResultGrader` | Exécute ta requête sur MySQL 5.7 (et 8.0 pour comparer) et compare le résultat à l'attendu, avec un diff |
| `OutputGrader` | Exercices « prédis la sortie » |
| `ParsonsGrader` | L'ordre des lignes ; plusieurs ordres peuvent être valides |
| `RefactoringGrader` | Les tests de caractérisation cachés passent toujours, **et** tes propres tests détectent des mutations |
| `ArchitectureGrader` | Les règles de dépendances (type Deptrac) sont respectées |
| `ReviewIssuesGrader` | Les problèmes que tu as signalés dans une MR simulée, comparés à la liste attendue (ligne et catégorie) |
| `AiProjectGrader` | Le parcours IA : schéma des fichiers, hooks testés avec des événements simulés, scripts testés avec un faux `claude` ou un faux serveur de modèle local, recherche RAG vérifiée avec des vecteurs précalculés |

**Choix de conception** :
- **Patron *Stratégie*** : un correcteur par type d'exercice, derrière une même interface. Ajouter un type
  d'exercice revient à ajouter une classe, sans modifier les autres (principe ouvert/fermé, le « O » de SOLID).
- **`Sandbox` est un port**, au sens de l'architecture hexagonale. Le domaine ne sait pas comment le code est
  isolé (conteneur, processus…). Ce choix viendra en phase 4, et on pourra remplacer le bac à sable par un faux
  dans les tests.
- **`GradingMode`** distingue un challenge, une révision et la **validation de contenu** (l'auteur soumet la
  solution de référence). Le même correcteur sert aux trois.

### 3.4 Niveaux, épreuves et preuves terrain

Ajouté après la phase 2 pour structurer la progression jusqu'au niveau « crack » (voir le
[référentiel de compétences](referentiel-competences.md)).

```mermaid
classDiagram
    direction LR
    class Competency {
        +domain: string
        +level: int
        +descriptor: string
    }
    class Level {
        +number: int
        +name: string
    }
    class LevelExam {
        +level: int
        +durationMinutes: int
        +criteria: ExamCriterion[]
    }
    class ExamCriterion {
        +label: string
        +threshold: string
    }
    class ExamAttempt {
        +startedAt: datetime
        +passed: bool
        +nextAllowedAt: datetime
    }
    class LearnerLevel {
        +level: int
        +reachedAt: datetime
    }
    class FieldEvidence {
        +label: string
        +estimateLowMinutes: int
        +estimateHighMinutes: int
        +actualMinutes: int
        +aiUsed: bool
        +reviewSummary: text
        +learned: text
        +validatedByTutorAt: datetime
    }
    Level "1" *-- "1..*" Competency : définit
    Competency "1" o-- "1..*" Concept : regroupe
    Level "1" -- "1" LevelExam : se valide par
    LevelExam "1" *-- "1..*" ExamCriterion
    Learner "1" *-- "0..*" ExamAttempt
    ExamAttempt "0..*" --> "1" LevelExam
    Learner "1" *-- "1" LearnerLevel
    Learner "1" *-- "0..*" FieldEvidence
```

**Règles ajoutées** :

| # | Règle | Où elle vit |
|---|---|---|
| R9 | Une épreuve ne se repasse qu'**au moins 7 jours** après la tentative précédente, avec des sujets jamais vus | `ExamAttempt.nextAllowedAt` |
| R10 | Les sujets d'épreuve ne réapparaissent jamais en exercice | Catalogue (sujets marqués « épreuve ») |
| R11 | Un niveau obtenu ne se perd pas | `LearnerLevel` |
| R12 | Le niveau 5 exige l'épreuve finale, la partie A du parcours IA, le projet de démonstration IA, au moins 90 % de notions ancrées et au moins 10 preuves terrain | Service de progression |
| R13 | Une preuve terrain ne contient jamais de texte de ticket, de code ou de nom : seulement un libellé, des durées et tes propres résumés | Formulaire et validation |

---

## 4. Diagrammes d'états

### 4.1 Un challenge

```mermaid
stateDiagram-v2
    [*] --> NOT_STARTED
    NOT_STARTED --> IN_PROGRESS : ouvrir l'exercice
    IN_PROGRESS --> IN_PROGRESS : tentative échouée / aide utilisée (si activée)
    IN_PROGRESS --> PARKED : mettre de côté
    PARKED --> IN_PROGRESS : reprendre (depuis le parcours ou la révision)
    IN_PROGRESS --> SUCCEEDED : tentative réussie (tous les tests verts)
    SUCCEEDED --> SUCCEEDED : nouvelle tentative pour améliorer

    note right of IN_PROGRESS
        Solution verrouillée.
        Seules les aides d'orientation
        sont possibles, si activées.
    end note
    note right of PARKED
        Rien n'est révélé.
        Le challenge entre
        dans la file de révision.
    end note
    note right of SUCCEEDED
        Solution commentée déverrouillée.
        Question « pourquoi ? » proposée.
    end note
```

Il n'existe **aucune transition** de `IN_PROGRESS` ou `PARKED` vers un état où la solution serait visible. La règle
« aucune réponse pendant un challenge » est donc une propriété du modèle, pas une option de l'interface.

### 4.2 La maîtrise d'une notion

```mermaid
stateDiagram-v2
    [*] --> UNSEEN
    UNSEEN --> DISCOVERED : fiche lue ou exemple commenté étudié
    DISCOVERED --> PRACTICED : premier succès (palier guidé ou avec aide)
    UNSEEN --> PRACTICED : premier succès
    PRACTICED --> ACQUIRED : succès en palier libre ou ticket, sans aide
    DISCOVERED --> ACQUIRED : succès en palier libre ou ticket, sans aide
    ACQUIRED --> ANCHORED : succès en révision, sans aide, au moins 7 jours après l'acquisition
    ACQUIRED --> PRACTICED : échec en révision
    ANCHORED --> ACQUIRED : échec en révision

    note right of ACQUIRED
        Ouvre le « moment Claude »
        de l'étape (parcours principal).
    end note
```

**Pourquoi ces règles** :
- « Acquise » exige un succès **sans aide** dans un palier **libre** : c'est le *mastery learning*.
- « Ancrée » exige une réussite **après un délai** : c'est la preuve de rétention, l'indicateur principal retenu en
  phase 1.
- Un échec ne fait redescendre que **d'un cran**. Une notion ancrée a fait ses preuves, un échec isolé ne doit pas
  tout effacer.

---

## 5. Diagrammes de séquence

### 5.1 Soumettre une tentative (le flux critique)

```mermaid
sequenceDiagram
    autonumber
    actor A as Apprenant
    participant UI as Interface
    participant L as Progression (Challenge)
    participant C as Catalogue
    participant G as Correction (GraderRegistry)
    participant S as Bac à sable
    participant M as Maîtrise
    participant R as Révision (FSRS)

    A->>UI: Soumettre son code
    UI->>L: submit(exerciseSlug, code)
    L->>L: Vérifier l'état (IN_PROGRESS ou SUCCEEDED)
    L->>C: Charger l'exercice et ses tests
    C-->>L: Exercice, tests, contentVersion
    L->>G: grade(GradingRequest)
    G->>S: run(image, fichiers, commande, limites)
    Note over S: Sans réseau,<br/>limites de temps et de mémoire
    S-->>G: Sortie brute
    G-->>L: GradingResult (messages des tests)
    L->>L: Enregistrer la tentative
    alt Tous les tests passent
        L->>L: Passer à SUCCEEDED, déverrouiller la solution
        L-)M: Événement AttemptSucceeded
        M->>M: onSuccess(avec aide ?, palier, en révision ?)
        L-)R: Événement AttemptSucceeded
        R->>R: schedule(note déduite)
        L-->>UI: Succès, solution disponible, question « pourquoi ? »
    else Au moins un test échoue
        L-->>UI: Ce qui échoue (jamais comment corriger)
    end
    UI-->>A: Afficher le résultat
```

**Points de conception** :
- **Les étapes 4 à 9 sont synchrones** : tu attends le résultat, qui doit arriver en quelques secondes.
- **Les étapes 13 et 15 sont des événements de domaine**, asynchrones dans leur principe. La progression ne
  connaît ni la maîtrise ni la révision : elle annonce « une tentative a réussi », et chaque module réagit. On
  évite ainsi les dépendances croisées entre modules (section 7). C'est le même principe que RabbitMQ dans ton
  entreprise, en plus simple.
- **En cas d'échec**, le message vient du `failureMessage` du test, rédigé pour dire *quoi* et non *comment*.

### 5.2 La révision du jour

```mermaid
sequenceDiagram
    autonumber
    actor A as Apprenant
    participant UI as Interface
    participant R as Révision
    participant C as Catalogue
    participant L as Progression

    A->>UI: Ouvrir « Révision du jour »
    UI->>R: dailyQueue(budget = 15 min)
    R->>R: Cartes échues, des plus en retard aux moins en retard
    R->>R: Mélanger les notions (interleaving)
    loop Pour chaque carte, dans la limite du budget
        R->>C: Exercice de la notion, différent du précédent
        C-->>R: Exercice
    end
    R-->>UI: File d'exercices (notions masquées)
    loop Pour chaque exercice
        A->>UI: Résoudre
        UI->>L: submit(...) (voir 5.1)
        L-->>UI: Résultat
    end
    UI-->>A: Bilan : réussites, notions qui reviendront bientôt
```

**Points de conception** :
- **Le budget est en minutes**, pas en nombre de cartes. Il est estimé d'après tes temps moyens par exercice.
  C'est plus honnête pour planifier ta journée.
- **Les notions sont masquées** : reconnaître quelle notion s'applique fait partie de l'exercice (principe 2.3).
- **Une révision manquée** laisse simplement les cartes en retard. La file reprend au plus urgent, sans
  pénalité.

### 5.3 Vérifier un projet Claude

```mermaid
sequenceDiagram
    autonumber
    actor A as Apprenant
    participant UI as Interface
    participant SH as Galerie
    participant G as AiProjectGrader
    participant S as Bac à sable

    A->>UI: Déposer ses fichiers (CLAUDE.md, hooks, scripts…)
    UI->>G: grade(fichiers)
    G->>S: Valider les schémas (settings.json, frontmatter des skills)
    G->>S: Envoyer des événements simulés aux hooks
    G->>S: Exécuter les scripts avec un faux « claude »
    S-->>G: Résultats
    G-->>UI: Rapport de vérification
    A->>UI: Cocher la checklist de démonstration
    A->>UI: Ajouter captures et notes
    UI->>SH: publish(projet)
    SH-->>A: Projet dans la galerie
```

Aucune IA n'est appelée : c'est la décision validée. Le faux `claude` renvoie une réponse fixe, ce qui teste la
**logique** de ton script (lecture du JSON, gestion des erreurs, codes de sortie). Ce qui n'est pas vérifiable
reste dans la checklist que tu coches.

---

## 6. Diagramme d'activité : le déroulé d'une étape du parcours principal

```mermaid
flowchart TD
    S([Début de l'étape]) --> CTX[Lire le ticket et la fiche métier : 2 min]
    CTX --> RAP[Questions de rappel sur les notions précédentes]
    RAP --> K{Type de la nouvelle notion ?}
    K -- Conceptuelle --> DEF[Défi exploratoire : 10 min max, sans enjeu]
    DEF --> EXP[Explication et fiche]
    K -- Procédurale --> EX[Exemple commenté]
    EXP --> EX
    EX --> Q{Déjà à l'aise ?<br/>prédiction réussie du premier coup}
    Q -- Oui --> LIB
    Q -- Non --> PAR[Complétion ou Parsons]
    PAR --> LIB[Exercice libre, sans IA]
    LIB --> OK{Réussi ?}
    OK -- Non --> CH{Continuer ?}
    CH -- Oui --> LIB
    CH -- Mettre de côté --> PK[Challenge mis de côté<br/>et ajouté à la révision]
    PK --> NEXT
    OK -- Oui --> WHY[Question « pourquoi ? » puis solution commentée]
    WHY --> MORE{D'autres notions dans l'étape ?}
    MORE -- Oui --> K
    MORE -- Non --> TIC[Ticket complet, sans IA]
    TIC --> ACQ{Notions de l'étape acquises ?}
    ACQ -- Oui --> CLA[Moment Claude : refaire ou étendre le ticket avec Claude, puis relire son travail]
    ACQ -- Non --> NEXT
    CLA --> NEXT[Révisions planifiées, étape terminée]
    NEXT --> E([Fin])
```

**À retenir** :
- **Les paliers guidés sont sautés** quand tu réussis la prédiction du premier coup. C'est l'*effet de
  renversement d'expertise* : trop d'aide ralentit celui qui sait déjà.
- **Mettre de côté ne bloque pas** la suite de l'étape. Les prérequis sont recommandés, pas imposés.
- **Le moment Claude vient en dernier**, et seulement si les notions sont acquises sans IA.

---

## 7. Composants : un monolithe modulaire

Level Up sera construit en **monolithe modulaire** : des modules par domaine, communiquant par des
**ports** et des **DTO**, avec des dépendances contrôlées automatiquement. C'est une initiative de ma part : le
code de la plateforme devient lui-même un exemple que tu pourras lire et comparer à ce que tu apprends.

```mermaid
flowchart TB
    subgraph UI["Interface (pages, API HTTP)"]
        WEB[Web]
    end

    subgraph MOD["Modules métier"]
        ID[Identity<br/>comptes, sessions, réglages]
        CAT[Catalog<br/>parcours, notions, exercices]
        LRN[Learning<br/>challenges, tentatives]
        GRD[Grading<br/>correcteurs]
        MAS[Mastery<br/>états de maîtrise]
        REV[Review<br/>cartes FSRS, file du jour]
        INS[Insights<br/>tableau de bord, carte de compétences, calibration]
        SHW[Showcase<br/>galerie Claude]
    end

    subgraph INFRA["Infrastructure partagée"]
        BUS[(Bus d'événements<br/>en mémoire)]
        DB[(Base de données)]
        SBX[[Adaptateur de bac à sable]]
    end

    WEB --> ID & CAT & LRN & REV & INS & SHW
    LRN -->|port CatalogReader| CAT
    LRN -->|port Grader| GRD
    SHW -->|port Grader| GRD
    REV -->|port CatalogReader| CAT
    GRD -->|port Sandbox| SBX
    LRN -. publie AttemptSucceeded / AttemptFailed .-> BUS
    BUS -. notifie .-> MAS
    BUS -. notifie .-> REV
    INS -->|lecture seule| MAS & REV & LRN
```

**Règles de dépendances**, vérifiées automatiquement dans la CI :
1. Un module ne connaît un autre module **que par ses ports** (interfaces et DTO publics), jamais par ses classes
   internes.
2. **Aucun cycle**. `Learning` ne dépend ni de `Mastery` ni de `Review` : il publie des événements.
3. **`Catalog` ne dépend de personne** : c'est la base, et il est en lecture seule à l'exécution.
4. Dans chaque module, trois couches : **Domain** (aucune dépendance technique), **Application** (cas
   d'utilisation) et **Infrastructure** (base de données, bac à sable). Le domaine ne dépend jamais de
   l'infrastructure.
5. **`Insights` ne fait que lire** : il construit ses vues sans modifier les autres modules.

---

## 8. Modèle de données : la progression

**Choix structurant** : le **contenu** et **ta progression** ne sont pas stockés au même endroit.

| | Contenu (catalogue) | Progression |
|---|---|---|
| Nature | Le même pour tout le monde, rédigé par un auteur | Propre à chaque apprenant, écrit à chaque action |
| Stockage | **Fichiers versionnés dans Git** (texte et code), chargés au démarrage | **Base de données relationnelle** |
| Pourquoi | Relu en merge request, avec un historique, et testé en CI (« la solution de référence passe ses tests ») | Requêtes, transactions, intégrité |
| Lien | Identifiants stables (`slug`) et `contentVersion` | Référence le contenu par `slug` |

Le schéma ci-dessous ne concerne donc que la progression. Les types sont génériques ; le moteur sera choisi en
phase 4.

```mermaid
erDiagram
    LEARNERS ||--|| SETTINGS : "a"
    LEARNERS ||--o{ CHALLENGES : "travaille sur"
    CHALLENGES ||--o{ ATTEMPTS : "contient"
    ATTEMPTS ||--|{ TEST_OUTCOMES : "produit"
    CHALLENGES ||--o{ AID_USAGES : "enregistre"
    CHALLENGES ||--o| SELF_EXPLANATIONS : "conclut par"
    LEARNERS ||--o{ CONCEPT_MASTERIES : "a"
    LEARNERS ||--o{ REVIEW_CARDS : "révise"
    REVIEW_CARDS ||--o{ REVIEW_LOGS : "historise"
    LEARNERS ||--o{ CALIBRATION_ENTRIES : "tient"
    LEARNERS ||--o{ SHOWCASE_ENTRIES : "publie"
    LEARNERS ||--|| LEARNER_LEVELS : "a atteint"
    LEARNERS ||--o{ EXAM_ATTEMPTS : "passe"
    LEARNERS ||--o{ FIELD_EVIDENCES : "consigne"
    SHOWCASE_ENTRIES ||--o{ CHECKLIST_CHECKS : "coche"

    LEARNERS {
        uuid id PK
        string email UK
        string password_hash
        datetime created_at
    }
    SETTINGS {
        uuid learner_id PK, FK
        bool orientation_aids_enabled "défaut : faux"
        int daily_review_minutes "défaut : 15"
        string theme
    }
    CHALLENGES {
        uuid id PK
        uuid learner_id FK "UK avec exercise_slug"
        string exercise_slug "UK avec learner_id"
        string state
        datetime started_at
        datetime succeeded_at
        int time_spent_seconds
    }
    ATTEMPTS {
        uuid id PK
        uuid challenge_id FK
        text code
        string content_version
        bool passed
        int duration_ms
        string mode "challenge, révision, validation"
        datetime submitted_at
    }
    TEST_OUTCOMES {
        uuid attempt_id PK, FK
        string test_name PK
        bool passed
        string message
    }
    AID_USAGES {
        uuid challenge_id PK, FK
        int aid_position PK
        datetime used_at
    }
    SELF_EXPLANATIONS {
        uuid challenge_id PK, FK
        text answer
        datetime written_at
    }
    CONCEPT_MASTERIES {
        uuid learner_id PK, FK
        string concept_slug PK
        string state
        datetime acquired_at
        datetime updated_at
    }
    REVIEW_CARDS {
        uuid id PK
        uuid learner_id FK "UK avec concept_slug"
        string concept_slug
        float stability
        float difficulty
        datetime due "indexé"
        int reps
        int lapses
        string last_exercise_slug
    }
    REVIEW_LOGS {
        uuid id PK
        uuid review_card_id FK
        string rating
        string exercise_slug
        datetime reviewed_at
    }
    CALIBRATION_ENTRIES {
        uuid id PK
        uuid learner_id FK
        string label
        string context "plateforme ou travail réel"
        int estimate_low_minutes
        int estimate_high_minutes
        int actual_minutes
        bool ai_used
        datetime created_at
    }
    SHOWCASE_ENTRIES {
        uuid id PK
        uuid learner_id FK
        string project_slug
        text notes
        datetime published_at
    }
    CHECKLIST_CHECKS {
        uuid showcase_entry_id PK, FK
        string item_label PK
        datetime checked_at
    }
    LEARNER_LEVELS {
        uuid learner_id PK, FK
        int level
        datetime reached_at
    }
    EXAM_ATTEMPTS {
        uuid id PK
        uuid learner_id FK
        int level
        bool passed
        datetime started_at
        datetime next_allowed_at
    }
    FIELD_EVIDENCES {
        uuid id PK
        uuid learner_id FK
        string label
        int estimate_low_minutes
        int estimate_high_minutes
        int actual_minutes
        bool ai_used
        text review_summary
        text learned
        datetime validated_by_tutor_at
    }
```

**Choix de modélisation** :
- **Troisième forme normale** : chaque information n'est stockée qu'une fois. Le résultat global d'une tentative
  (`passed`) est la seule redondance volontaire : il se déduit de `TEST_OUTCOMES`, mais on le lit très souvent (en
  lecture) et il ne change jamais après écriture (pas de risque d'incohérence).
- **Clés naturelles composites** pour les tables de liaison (`AID_USAGES`, `TEST_OUTCOMES`, `CONCEPT_MASTERIES`) :
  la contrainte d'unicité y est la règle métier elle-même. Par exemple, une aide ne peut être comptée qu'une fois
  par challenge.
- **Index prévus** :
  - `REVIEW_CARDS (learner_id, due)` pour la file du jour, la requête la plus fréquente ;
  - `ATTEMPTS (challenge_id, submitted_at)` pour l'historique ;
  - `CHALLENGES (learner_id, state)` pour le tableau de bord.
- **Identifiants UUID** : ils sont générés par l'application, ce qui permet de créer un agrégat complet avant de
  l'écrire, et ils ne révèlent pas le nombre d'enregistrements.
- **Pas de clé étrangère vers le contenu** : le contenu n'est pas en base (voir le tableau plus haut). La
  cohérence est vérifiée par l'application au démarrage : un `slug` inconnu est signalé.

---

## 9. Ce que je te demande de valider

1. **Le découpage du domaine** (section 3) : catalogue, progression et correction, avec les 8 types d'exercice.
2. **Les règles R1 à R8** (section 3.2), en particulier :
   - R4 : une notion est « ancrée » après une révision réussie **au moins 7 jours** après son acquisition ;
   - R5 : la note de révision est **calculée automatiquement**, sans auto-évaluation.
3. **Le contenu en fichiers versionnés dans Git**, séparé de ta progression qui est en base de données (section
   8).
4. **Level Up construit en monolithe modulaire**, avec des règles de
   dépendances vérifiées automatiquement (section 7).
5. **La validation automatique du contenu** : un exercice n'est publié que si sa solution de référence passe ses
   propres tests.

La phase 3, le design UX/UI, s'appuiera sur ces cas d'utilisation et ces états pour les maquettes.
