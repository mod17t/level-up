---
title: "Les mots de la logique : et, ou, non, si… alors, pour tout, il existe"
level: 1
kind: procedural
minutes: 8
summary: Combiner des conditions avec et, ou, non (et dire leur contraire), lire « si… alors » et « si et seulement si », comprendre « pour tout » et « il existe », et réfuter par un contre-exemple, avec leur traduction en PHP.
seeAlso: [maths.equations, maths.logique]
---
## Et, ou, non

Une condition est vraie ou fausse. On les combine comme dans un `if` :

| Français | Maths | PHP | Vraie quand… |
|---|---|---|---|
| A et B | A ∧ B | `$a && $b` | les deux sont vraies |
| A ou B | A ∨ B | `$a \|\| $b` | au moins une est vraie (les deux, c'est permis) |
| non A | ¬A | `!$a` | A est fausse |

« 11 ≤ n ≤ 50 » est un « et » : `$n >= 11 && $n <= 50`.

**Dire le contraire** : non (A et B) = (non A) ou (non B), et non (A ou B) = (non A) et (non B). Le contraire de
« entre 11 et 50 » est `$n < 11 || $n > 50`.

## Si… alors

A ⇒ B (« si A alors B ») n'est fausse que dans un cas : **A vraie et B fausse**. Si A est fausse, elle ne promet
rien. En PHP, « la règle est respectée » s'écrit `!$a || $b`.

« Si A alors B » ne dit pas « si B alors A » : « s'il pleut, le sol est mouillé » ne dit pas que le sol mouillé
vient de la pluie.

**Si et seulement si** (A ⇔ B) : A et B sont vraies ensemble ou fausses ensemble. En PHP : `$a === $b`.

## Pour tout, il existe

- **Pour tout** x, P(x) (∀) : P est vraie sans exception. Un seul **contre-exemple** la rend fausse.
- **Il existe** x tel que P(x) (∃) : au moins un exemple la rend vraie.

```php
// Pour tout : on cherche une exception.
foreach ($scores as $s) { if ($s < 0) { return false; } }
return true;

// Il existe : on cherche un exemple.
foreach ($scores as $s) { if ($s === 0) { return true; } }
return false;
```

Le contraire de « pour tout x, P(x) » est « il existe un x pour lequel P(x) est fausse ». Des exemples ne
démontrent jamais un « pour tout » sur une infinité de cas : il faut un raisonnement.

Ces mots reviennent dans les preuves d'algorithmes (saison 4 : « l'invariant est vrai pour tout tour de boucle »)
et sont formalisés en saison 14.
