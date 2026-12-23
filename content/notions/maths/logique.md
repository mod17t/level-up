---
title: Logique et démonstrations
level: 3
kind: conceptual
minutes: 12
summary: Propositions, connecteurs, implication et contraposée, quantificateurs et leur négation, et les quatre façons de démontrer (directe, par contraposée, par l'absurde, par cas), plus le contre-exemple.
seeAlso: [maths.recurrence, algo.preuve, maths.ensembles]
---
## Propositions et connecteurs

Une **proposition** est vraie ou fausse : « le colis pèse plus de 5 kg ». On les combine avec `non` (¬), `et`
(∧), `ou` (∨, inclusif), `implique` (⇒) et `équivaut` (⇔). Une **table de vérité** donne la valeur d'une formule
pour chaque combinaison de ses variables : 2ⁿ lignes pour n variables.

## L'implication, le connecteur piège

`A ⇒ B` n'est fausse que dans un cas : A vraie et B fausse. Quand A est fausse, `A ⇒ B` est vraie (« si le robot
est sur la Lune, il livre à l'heure » est vraie pour un robot qui n'y est pas).

| Formule | Nom | Équivalente à `A ⇒ B` ? |
|---|---|---|
| `¬B ⇒ ¬A` | contraposée | **oui**, toujours |
| `B ⇒ A` | réciproque | non |
| `¬A ⇒ ¬B` | inverse | non (c'est la contraposée de la réciproque) |
| `¬A ∨ B` | | oui |

La négation de `A ⇒ B` est `A ∧ ¬B` : « A, et pourtant pas B ».

## Quantificateurs

`∀x, P(x)` : pour tout x. `∃x, P(x)` : il existe un x. Leur négation échange les deux :

```text
¬(∀x, P(x))  ⟺  ∃x, ¬P(x)        un seul contre-exemple suffit à réfuter « pour tout »
¬(∃x, P(x))  ⟺  ∀x, ¬P(x)
```

L'ordre compte : `∀ robot ∃ quai` (chaque robot a son quai) n'est pas `∃ quai ∀ robot` (un quai pour tous).

## Quatre façons de démontrer `A ⇒ B`

- **Directe** : supposer A, enchaîner des étapes justifiées jusqu'à B.
- **Par contraposée** : supposer ¬B, arriver à ¬A. Utile quand ¬B donne plus de prise que A.
- **Par l'absurde** : supposer A et ¬B, arriver à une contradiction. Exemple classique : √2 n'est pas une
  fraction.
- **Par cas** : découper en cas qui couvrent tout (n pair, n impair) et démontrer chacun.

Pour réfuter un énoncé universel, **un contre-exemple** suffit ; pour démontrer un énoncé universel, aucun nombre
d'exemples ne suffit.

## Le lien avec le code

Une table de vérité est une preuve par cas exhaustive, qu'un programme vérifie. Une **règle « si A et B alors C »**
appliquée jusqu'à ne plus rien déduire, c'est le **modus ponens** répété : c'est ainsi que raisonnent les moteurs
de règles et les systèmes de types.
