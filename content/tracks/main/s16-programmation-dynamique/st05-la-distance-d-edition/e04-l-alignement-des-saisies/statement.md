## Ticket VOL-1454 · L'alignement des saisies

Pour montrer à l'opérateur ce qui a été corrigé, l'écran affiche la saisie et l'adresse l'une sous l'autre :

```text
ru- des lillas
rue des li-las
```

Un `-` en haut marque un caractère **inséré**, un `-` en bas un caractère **supprimé**, deux caractères
différents un **remplacement**. Les coûts des opérations sont donnés par un dict
`{"inserer": …, "supprimer": …, "remplacer": …}` (des entiers strictement positifs), et valent 1 par défaut.
Dans `alignement.py`, écris :

- **`aligner(a, b, couts)`** : `(cout, ligne_a, ligne_b)`, un alignement de coût total minimal. Aucune colonne
  ne contient deux `-`, et retirer les `-` de chaque ligne redonne `a` et `b`. S'il y a plusieurs alignements
  de coût minimal, n'importe lequel convient.
- **`meilleure_adresse(saisie, adresses, couts)`** : `(adresse, cout)` pour l'adresse la moins chère à atteindre
  depuis la saisie, la première du carnet à coût égal ; `None` pour un carnet vide.

Les chaînes ne contiennent pas de `-` et font jusqu'à 300 caractères. Les arguments reçus ne doivent pas être
modifiés.
