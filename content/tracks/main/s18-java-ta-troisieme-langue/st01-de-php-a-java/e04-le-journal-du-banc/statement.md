## Ticket SIL-1614 · Le journal du banc

À chaque passage, le banc écrit une ligne par puce testée : `identifiant;verdict;fréquence`, par exemple
`W12-0342;OK;3125` (la fréquence est en MHz). Écris `Journal.resumer(lignes)`, qui renvoie le résumé d'un
passage sous la forme exacte :

```
lignes : 4, bonnes : 2, rejetées : 1, invalides : 1, fréquence moyenne des bonnes : 3112.5 MHz
```

- Une ligne **vide** ou faite seulement d'espaces est ignorée : elle ne compte nulle part.
- Les espaces autour de chaque champ sont tolérés (` W12-0342 ; OK ; 3125 ` est valide).
- Une ligne est **invalide** si elle n'a pas exactement trois champs, si l'identifiant est vide, si le verdict
  ne vaut pas exactement `OK` ou `KO` (en majuscules), ou si la fréquence n'est pas un entier strictement
  positif. Une ligne invalide compte dans `lignes` et dans `invalides`, et nulle part ailleurs.
- Une ligne valide est **bonne** si son verdict est `OK`, **rejetée** s'il est `KO`.
- La fréquence moyenne porte sur les bonnes puces, avec un chiffre après le point (`3000.7`). S'il n'y a
  aucune bonne puce, la fin du résumé est `fréquence moyenne des bonnes : aucune`.
