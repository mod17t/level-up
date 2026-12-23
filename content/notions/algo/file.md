---
title: La file et le tampon circulaire
level: 2
kind: procedural
minutes: 5
summary: Premier entré, premier sorti, en O(1) des deux côtés ; et le tampon circulaire, qui garde les n derniers éléments dans une place fixe.
seeAlso: [algo.pile, php.spl]
---
## Le principe

Une file ajoute à la queue et retire en tête, chacun en O(1). C'est l'ordre « premier arrivé, premier servi » des
messages, des tâches et des parcours en largeur.

## Le piège du tableau PHP

`array_shift` retire la tête **et renumérote** tout le tableau : O(n). Deux solutions sans renumérotation :

- garder un **indice de tête** qui avance, et oublier les cases déjà lues (`unset`) ;
- ou utiliser `SplQueue`.

## Le tampon circulaire

Pour garder seulement les `n` derniers éléments (les dernières images d'une caméra, les 1 000 derniers événements),
on réserve `n` cases et on écrit en tournant :

```
capacité 4, on écrit a b c d e f
cases :   [e][f][c][d]
tête (le plus ancien) : case 2 → c d e f
```

L'indice d'écriture avance de `(i + 1) % n`. Quand le tampon est plein, écrire écrase le plus ancien. Mémoire fixe,
O(1) par ajout, et aucune copie.

## La fenêtre glissante

« Combien d'événements dans les 60 dernières secondes ? » : une file d'horodatages. On ajoute chaque nouvel
événement en queue, puis on retire en tête tout ce qui est sorti de la fenêtre. Chaque événement entre une fois et
sort une fois : O(1) amorti par événement.
