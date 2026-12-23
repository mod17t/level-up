**Deux pointeurs** : `$i` dans le journal principal, `$j` dans celui de secours. À chaque tour, l'événement le plus
ancien des deux têtes sort, et seul son pointeur avance.

**`<=` et non `<`** : à heure égale, le principal sort d'abord, comme le demande le ticket. Avec `<`, le secours
passerait devant : le test « à heure égale » le détecte.

**Vider les restes** : quand un journal est épuisé, l'autre peut encore contenir des événements (tous plus
récents). Les deux boucles finales les ajoutent ; une seule des deux tourne réellement.

**`count()` une seule fois** : appeler `count()` à chaque tour est sans danger en PHP (le compte est stocké), mais
nommer `$n` et `$m` rend la boucle plus lisible.
