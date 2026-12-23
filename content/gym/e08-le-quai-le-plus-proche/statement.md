## Le quai le plus proche

Un robot doit rejoindre un quai de chargement dans l'entrepôt. Le plan est une liste de chaînes de même longueur :

- `.` une case libre, `#` un mur, `R` la position du robot (une seule), `Q` un quai (zéro, un ou plusieurs) ;
- le robot avance d'une case par pas, en haut, en bas, à gauche ou à droite, sans traverser de mur ni sortir du
  plan.

`pas_jusqu_au_quai(plan)` renvoie le nombre minimal de pas pour atteindre **un** quai, ou `-1` si aucun n'est
accessible. Le plan peut atteindre 300 × 300 cases.

```python
pas_jusqu_au_quai([
    "R.#Q",
    ".##.",
    "....",
])   # 7 : bas, bas, droite, droite, droite, haut, haut
```
