## Ticket SIL-1754 · Pousser les négations

Les commerciaux ne savent pas lire « non ((fréquence ≥ 3000 et consommation ≤ 1500)) ». L'équipe veut faire descendre la
négation jusqu'aux feuilles, avec une fonction `contraire(r)` qui remplacera `Non(r)` :

| Si r est… | contraire(r) est… |
|---|---|
| une feuille (`Constante`, `FrequenceMin`, `ConsommationMax`, `DansCategorie`) | `Non(r)` |
| `Et(g, d)` | `Ou(contraire(g), contraire(d))` |
| `Ou(g, d)` | `Et(contraire(g), contraire(d))` |
| `Non(s)` | `s` |

**Un exemple.** Prenons r = `Et(FrequenceMin(3000), ConsommationMax(1500))`. Alors contraire(r) est
`Ou(Non(FrequenceMin(3000)), Non(ConsommationMax(1500)))`. Une puce à 3400 MHz et 2500 mW :

- r la **refuse** : elle est assez rapide, mais elle consomme trop ;
- contraire(r) l'**accepte** : le côté gauche refuse (elle atteint 3000 MHz), le côté droit accepte (elle dépasse 1500 mW),
  et un « ou » se contente d'un côté.

Un exemple ne prouve rien pour les autres règles. Remets dans l'ordre la démonstration que `contraire(r)` accepte
exactement les puces que `r` refuse, quelle que soit la règle. Quatre lignes sont fausses : laisse-les de côté.

« p » désigne une puce quelconque ; « exactement quand » veut dire que les deux arrivent toujours ensemble : si l'un est
vrai, l'autre aussi, et si l'un est faux, l'autre aussi.
