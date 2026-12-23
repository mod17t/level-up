# Phase 3 — Design UX/UI

> Livrable de la phase 3 du projet **Level Up**.
> Objectif : une interface intuitive, agréable et motivante sans être infantilisante, conçue avec une méthode
> reconnue et appuyée sur les décisions des phases 1 et 2.
> Date : 1er décembre 2026.

**Les maquettes** :
- prototype cliquable, 8 écrans : [`design/prototype/index.html`](../design/prototype/index.html), à ouvrir dans un
  navigateur ;
- captures : [`design/screens/`](../design/screens/), en version ordinateur et téléphone.

---

## 1. Méthode

J'ai suivi le **Double Diamant** du Design Council britannique, dans le cadre de la **conception centrée sur
l'utilisateur** définie par la norme ISO 9241-210. L'interface est évaluée avec les **10 heuristiques de Nielsen**
et les règles d'accessibilité **WCAG 2.2, niveau AA**.

| Étape du Double Diamant | Ce que j'ai fait | Où |
|---|---|---|
| **Découvrir** | Recherche de la phase 1 : sciences de l'apprentissage, études sur l'IA, contexte d'usage | Phase 1 |
| **Définir** | Persona, tâches à accomplir (*jobs to be done*), parcours utilisateur, problèmes à résoudre | Sections 2 et 3 |
| **Développer** | Architecture de l'information, principes de design, wireframes, puis prototype haute fidélité | Sections 4 à 6 |
| **Livrer** | Système de design, évaluation heuristique, accessibilité, plan de test avec toi | Sections 7 à 9 |

**Une limite assumée** : la conception centrée sur l'utilisateur repose sur des tests avec de vrais utilisateurs.
Ici, il n'y en a qu'un, toi. C'est donc toi qui testeras le prototype, avec le protocole de la section 9. Ça
remplace les sessions de test qu'on ferait avec 5 personnes.

---

## 2. Qui utilise Level Up

### 2.1 Persona
La plateforme sert un seul compte. Le persona décrit la personne visée.

| | |
|---|---|
| **Situation** | Développement PHP en début de carrière, sur du code mélangeant legacy et moderne |
| **Objectif** | Prendre un ticket et le mener seul jusqu'au bout, sur n'importe quel projet |
| **Priorités** | Algorithmique, PHP, SQL. Claude pour le plaisir |
| **Temps disponible** | Des sessions courtes en semaine, plus longues certains week-ends |
| **Rapport à l'aide** | Veut se débrouiller : aucune réponse pendant un challenge |
| **Ce qui le fait décrocher** | Les interfaces infantilisantes, le sentiment de perdre son temps, ne pas voir ses progrès |
| **Appareils** | Ordinateur pour coder. Téléphone pour une révision ou un coup d'œil à la progression |

### 2.2 Tâches à accomplir (*jobs to be done*)
- **« Quand j'ai 15 minutes, je veux savoir quoi faire tout de suite**, sans réfléchir à mon programme. »
- **« Quand je bloque, je veux comprendre ce qui ne va pas** sans qu'on me donne la réponse. »
- **« Quand je réussis, je veux voir ce que j'ai vraiment acquis**, et comparer ma solution à celle d'un expert. »
- **« Quand je retrouve une notion au travail, je veux retrouver vite la fiche** que j'ai déjà travaillée. »
- **« Quand je me détends, je veux construire un truc fun avec Claude**, sans pression ni note. »

---

## 3. Parcours utilisateur : une journée type

| Moment | Ce que tu fais | Ce que tu ressens (risque) | Réponse du design |
|---|---|---|---|
| **Ouverture** (matin, 2 min) | Tu ouvres Level Up | « Par quoi je commence ? » (paralysie du choix) | L'écran **Aujourd'hui** propose une seule action en jaune et une durée totale estimée |
| **Révision** (15 min) | Exercices mélangés | « Je ne sais plus laquelle des notions s'applique » (inconfort voulu) | La notion est masquée, le temps restant affiché, la mise de côté sans pénalité |
| **Étape du parcours** (30 à 60 min) | Ticket, exercices, tentatives | « Je bloque depuis 20 minutes » (frustration) | Des messages de test précis, la fiche accessible, et un challenge qu'on peut mettre de côté. Rien ne donne la réponse |
| **Réussite** | Tests verts | « Est-ce que j'ai vraiment compris ? » | Une question « pourquoi ? », la solution commentée comparée à ta tentative, le changement d'état de la notion |
| **Au travail** (le lendemain) | Tu croises un LEFT JOIN | « Je l'ai vu, mais où ? » | Le **Référentiel** : la fiche, et la liste des exercices où tu l'as pratiquée |
| **Le soir** (loisir) | Projet Claude | « Je veux juste construire » | L'**Atelier IA** : un projet, une checklist, une galerie, aucune note |

---

## 4. Architecture de l'information

```mermaid
flowchart TB
    AUJ[Aujourd'hui<br/>écran d'accueil]
    PAR[Parcours<br/>saisons et étapes]
    CH[Challenge<br/>ticket, éditeur, tests]
    OK[Challenge réussi<br/>solution, « pourquoi ? »]
    REV[Révision du jour]
    GYM[Gym algo]
    SQL[SQL du jour]
    COMP[Compétences<br/>carte de maîtrise]
    REF[Référentiel<br/>fiches de notions]
    CL[Atelier IA<br/>projets, galerie]
    REG[Réglages<br/>aides, durée de révision, thème]

    AUJ --> REV & PAR & SQL & GYM & COMP
    PAR --> CH --> OK
    CH -.-> REF
    OK -.-> REF
    REV --> CH
    GYM --> CH
    SQL --> CH
    COMP -.-> REF
    AUJ -.-> CL
    AUJ -.-> REG
```

**Les choix** :
- **7 entrées de navigation**, dans l'ordre d'usage : Aujourd'hui, Parcours, Révision, Gym algo, SQL du jour,
  Compétences, Référentiel. L'**Atelier IA** est volontairement **séparé en bas** de la barre latérale, avec la
  mention « loisir » : c'est un espace à part, sans évaluation.
- **Un seul écran de challenge** pour tous les contextes (parcours, révision, Gym, SQL du jour) : tu apprends une
  interface une fois.
- **Le Référentiel est accessible partout** mais ne fait pas partie du flux : on y va, puis on revient.
- **Profondeur maximale : 3 clics** depuis l'accueil, quel que soit le contenu.

---

## 5. Principes de design

Ces principes traduisent les décisions des phases 1 et 2.

| # | Principe | Concrètement |
|---|---|---|
| 1 | **Une seule chose à faire maintenant** | Une seule action en jaune par écran : l'action recommandée. Tout le reste est en noir ou en contour |
| 2 | **Le progrès réel, pas des points** | La carte de compétences montre la maîtrise réelle par des formes (vide, à moitié pleine, pleine, ancrée). Ni XP, ni badges, ni classement |
| 3 | **Dire quoi, jamais comment** | Les messages d'échec décrivent l'écart (« 7 lignes au lieu de 9 ») et montrent les lignes manquantes, sans suggérer de correction |
| 4 | **Pas de punition** | Une série souple (5 jours sur 7), la mise de côté sans pénalité, des révisions en retard qui reprennent au plus urgent sans reproche |
| 5 | **La politique IA toujours visible** | Une étiquette « Sans IA » sur chaque exercice concerné. Le moment Claude n'apparaît qu'après réussite |
| 6 | **Sérieux mais chaleureux** | Tutoiement, phrases courtes, vocabulaire du métier. Aucune mascotte, aucun confetti, aucun emoji |
| 7 | **Le code au centre** | Sur l'écran de challenge, l'éditeur et les résultats occupent la place principale. Le ticket reste à gauche, toujours lisible |
| 8 | **Des contextes concrets et variés** | Chaque exercice affiche son contexte (FlottO, Vigie, Scène, Arène ou un autre domaine). Chaque ticket a son encart « Contexte métier » de 2 lignes |

---

## 6. Les maquettes

La direction visuelle s'inspire d'un **plan d'architecte** : fond blanc, encre noire, des aplats gris béton pour
structurer, et **un seul jaune de signalisation** pour l'action à faire. C'est sobre, précis et professionnel, sans
la froideur d'un outil d'entreprise. Le vert et le rouge sont réservés aux résultats de tests.

| # | Écran | Ce qu'il montre | Capture |
|---|---|---|---|
| 1 | **Aujourd'hui** | Le programme du jour avec une seule action en jaune, la semaine (objectif souple), les chiffres de maîtrise et la carte de compétences | [ordinateur](../design/screens/1-aujourdhui.png) · [téléphone](../design/screens/1-aujourdhui-mobile.png) |
| 2 | **Parcours** | Les saisons sous forme d'itinéraire. L'étape en cours est marquée en jaune, avec les notions qu'elle introduit et leur état | [ordinateur](../design/screens/2-parcours.png) · [téléphone](../design/screens/2-parcours-mobile.png) |
| 3 | **Challenge en cours** | Le ticket FLO-214 en SQL, l'éditeur, puis 2 tests sur 3. Le test en échec montre les lignes manquantes. **Aucun bouton de solution** | [ordinateur](../design/screens/3-challenge.png) · [téléphone](../design/screens/3-challenge-mobile.png) |
| 4 | **Challenge réussi** | La notion passe de « pratiquée » à « acquise ». La question « pourquoi ? », la solution commentée comparée à ta tentative, puis le moment Claude | [ordinateur](../design/screens/4-reussi.png) · [téléphone](../design/screens/4-reussi-mobile.png) |
| 5 | **Révision** | Un exercice « prédis la sortie », la notion masquée, la progression et le temps restant | [ordinateur](../design/screens/5-revision.png) · [téléphone](../design/screens/5-revision-mobile.png) |
| 6 | **Compétences** | La carte complète par domaine, plus « à consolider », « bientôt ancrées » et « mises de côté » | [ordinateur](../design/screens/6-competences.png) · [téléphone](../design/screens/6-competences-mobile.png) |
| 7 | **Fiche** | La fiche LEFT JOIN : schéma, quand s'en servir, le piège, MySQL 5.7 contre 8.0, et où tu l'as pratiquée | [ordinateur](../design/screens/7-fiche.png) · [téléphone](../design/screens/7-fiche-mobile.png) |
| 8 | **Projet Claude** | Le « geste » et « ce qui reste », les vérificateurs (dont un échec avec le faux `claude`), la checklist et la galerie | [ordinateur](../design/screens/8-claude.png) · [téléphone](../design/screens/8-claude-mobile.png) |

![Écran de challenge en cours](../design/screens/3-challenge.png)

### Détails qui comptent
- **La carte de compétences** encode la maîtrise par la **forme** (pointillés, contour, demi-remplissage, plein,
  plein avec liseré jaune) et non par la seule couleur. Elle reste lisible en niveaux de gris et pour les
  daltoniens.
- **La notion masquée en révision** est annoncée sous l'exercice, pour que ce ne soit pas perçu comme un bug.
- **« Mettre de côté »** est toujours visible mais à gauche, en bouton secondaire. On peut l'utiliser sans culpabiliser, sans que ce soit l'action par défaut.
- **Le nombre de tentatives et le temps passé** sont affichés sans jugement : ce sont des faits, utiles pour ton
  journal de calibration.
- **Sur téléphone**, la navigation passe en une ligne défilante en haut, et l'écran de challenge s'empile :
  ticket, éditeur, puis tests. Le travail sur le code se fera surtout sur ordinateur, mais révision et fiches
  sont confortables sur téléphone.

---

## 7. Système de design

### 7.1 Couleurs
Chaque couleur a une valeur claire et une valeur sombre ; le thème suit les réglages du système.

| Rôle | Clair | Sombre | Usage |
|---|---|---|---|
| Fond | `#ffffff` | `#1a1a19` | Fond de page |
| Encre | `#121212` | `#f1f1ec` | Texte, boutons principaux, formes de maîtrise |
| Secondaire | `#5b5b57` | `#b4b4ad` | Texte d'accompagnement |
| Plan | `#ececE8` | `#252523` | Barre latérale, ticket, panneaux |
| Ligne | `#d2d2cd` | `#3a3a36` | Bordures, séparateurs |
| **Jaune signal** | `#ffe600` | `#ffe600` | **Uniquement** l'action recommandée, l'étape en cours, les notions ancrées |
| Succès | `#1d6b34` sur `#e6f2ea` | `#5fcf83` sur `#1d2e22` | Tests réussis |
| Échec | `#b3261e` sur `#fbeceb` | `#ff8a80` sur `#3a2321` | Tests échoués, lignes manquantes |

**Contrastes vérifiés** (WCAG AA : 4,5 minimum pour le texte) : encre sur fond 18,7 (sombre 15,4) ; secondaire sur
fond 6,8 (sombre 8,4) ; texte sur jaune 14,8 ; vert sur fond vert 5,7 (sombre 7,3) ; rouge sur fond rouge 5,7
(sombre 6,4).

### 7.2 Typographie
- **Hanken Grotesk** pour l'interface : lisible, neutre, avec du caractère dans les titres. Graisses 400, 500 et
  600.
- **JetBrains Mono** pour le code, conçue pour lui : ligatures désactivées par défaut, `0` et `O` bien distincts.
- **Quatre tailles** : titre 30 à 44 px, sous-titre 21 px, texte 16 px, petit texte 14 px. Rien sous 13 px.

### 7.3 Composants
| Composant | Variantes | Règle |
|---|---|---|
| Bouton | principal (jaune), secondaire (contour noir), discret (contour gris) | Un seul principal par écran. Zone cliquable de 44 px minimum |
| Étiquette | « Sans IA », palier, moteur SQL, « Loisir » | Toujours en haut à droite du titre |
| Résultat de test | réussi, échoué | Icône **et** couleur **et** texte. Message d'échec rédigé, extrait de résultat si utile |
| Forme de maîtrise | 5 états | Forme d'abord, couleur ensuite. Libellé au survol et dans la légende |
| Panneau | bordé, plan | Bordé pour le contenu, plan pour le contexte (ticket, explication) |
| Éditeur | numéros de ligne, en-tête (fichier, tentative, temps), pied (actions) | Défilement horizontal interne, jamais celui de la page |

---

## 8. Évaluation

### 8.1 Heuristiques de Nielsen

| Heuristique | Comment la maquette la respecte |
|---|---|
| 1. Visibilité de l'état du système | Tentative n°, temps passé, tests « 2 sur 3 », progression en révision, état de chaque notion |
| 2. Correspondance avec le monde réel | Vocabulaire du métier (ticket, critères d'acceptation, conducteur, amende) et du développement |
| 3. Contrôle et liberté | Mettre de côté et reprendre à tout moment, sans perte. Prérequis recommandés mais jamais bloquants |
| 4. Cohérence et standards | Un seul écran de challenge pour tous les contextes. Les mêmes boutons au même endroit |
| 5. Prévention des erreurs | « Exécuter » est séparé de « Soumettre » : tu testes sans consommer de tentative |
| 6. Reconnaître plutôt que se souvenir | Les liens vers les fiches et le schéma sont dans le ticket, et le contexte métier est rappelé |
| 7. Flexibilité | Les paliers guidés sont sautés si tu réussis la prédiction. La durée de révision est réglable |
| 8. Esthétique et minimalisme | Une couleur d'action, peu d'éléments par écran, aucune décoration |
| 9. Aider à comprendre les erreurs | Des messages de test qui décrivent l'écart, avec les lignes manquantes |
| 10. Aide et documentation | Le Référentiel, toujours accessible et relié aux exercices |

### 8.2 Accessibilité (WCAG 2.2 AA)
- **Contrastes** vérifiés (section 7.1).
- **Information jamais portée par la seule couleur** : les tests ont une icône et un texte, la maîtrise a une
  forme.
- **Navigation au clavier** : focus visible (contour de 3 px), ordre logique, liens de navigation identifiés.
- **Zones cliquables** de 44 px minimum.
- **Structure sémantique** : titres hiérarchisés, `role="status"` sur les résultats de tests pour qu'un lecteur
  d'écran les annonce.
- **Mouvement réduit** : la seule animation (l'apparition d'écran) est désactivée si le système le demande.
- **Aucun débordement horizontal** de 390 px à 1366 px de large, vérifié automatiquement sur les 8 écrans.

### 8.3 Sécurité de l'interface
La version finale appliquera une **CSP stricte qui interdit le JavaScript inline**, une protection efficace contre
les failles XSS : tout le
script sera dans des fichiers séparés. Le prototype, lui, garde son script dans la page, ce qui est sans
conséquence pour une maquette.

---

## 9. Ton test du prototype

Ouvre [`design/prototype/index.html`](../design/prototype/index.html) dans un navigateur. Pour chaque tâche,
**dis à voix haute ce que tu penses** en le faisant (c'est la méthode *think aloud*), puis note ce qui t'a fait
hésiter.

| # | Tâche | Ce qu'on vérifie |
|---|---|---|
| 1 | Tu as 15 minutes. Que fais-tu ? | Que l'action prioritaire est évidente |
| 2 | Reprends le challenge en cours et explique pourquoi un test échoue | Que le message d'échec suffit pour comprendre sans donner la réponse |
| 3 | Trouve la fiche LEFT JOIN depuis le challenge | Que le Référentiel est trouvable au bon moment |
| 4 | Dis quelles notions SQL sont acquises et lesquelles sont ancrées | Que la carte de compétences est lisible sans légende |
| 5 | Ouvre le projet Claude et dis ce qu'il te reste à faire | Que l'Atelier IA est clair et sans pression |

Ensuite, réponds à trois questions :
1. **Qu'est-ce qui t'a donné envie de continuer ?**
2. **Qu'est-ce qui t'a agacé ou paru infantilisant ?**
3. **Qu'est-ce qui manque ?**

---

## 10. Ce que je te demande de valider

1. **La direction visuelle** : blanc, noir, gris béton, un seul jaune pour l'action, Hanken Grotesk et JetBrains
   Mono.
2. **L'architecture de l'information**, avec l'Atelier IA séparé en bas de la navigation.
3. **Les 8 principes de design** (section 5).
4. **L'écran de challenge** : ticket à gauche, éditeur et tests à droite, aucun bouton de solution.
5. **Ton retour sur le test** de la section 9. Il peut changer les maquettes avant la phase 4.
