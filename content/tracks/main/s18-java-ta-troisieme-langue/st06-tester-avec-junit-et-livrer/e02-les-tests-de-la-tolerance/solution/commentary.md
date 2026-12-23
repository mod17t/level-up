- Chaque borne a deux tests : pile dessus (doit passer) et juste au-delà (doit échouer). Le premier détecte le
  `<` à la place du `<=`, le second une tolérance trop large.
- La borne **basse** est indispensable : sans valeur absolue, toute mesure sous la cible paraît dans la
  tolérance (`500` passerait) ; et si la tolérance est calculée sur la mesure, `950` sort de la tolérance
  (5 % de 950 font 47,5, moins que l'écart de 50) alors que `1050` y reste. Seul un test à `950` voit ce bogue.
- `0` comme cible et `-1` comme pourcentage testent les deux moitiés de la condition de refus, séparément.
- Pour le verdict, deux mesures hors tolérance doivent donner « à recalibrer » : c'est la frontière avec
  « hors service », et le seul cas qui détecte un seuil décalé d'une unité.
- Les valeurs attendues viennent des commentaires, calculées à la main : `5 % de 1000 = 50`.
