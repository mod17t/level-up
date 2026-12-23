- Le premier passage vérifie les doublons sur **toutes** les puces, y compris celles du rebut, puis sépare le rebut, qui
  va directement parmi les seules.
- Les candidates sont copiées dans une nouvelle liste, puis triées par fréquence : la liste reçue ne bouge pas.
- On avance dans la liste triée. Si la voisine est assez proche, on forme la paire et on avance de **deux** ; sinon la
  puce reste seule et on avance d'un. Le test `i + 1 < taille` protège la dernière puce.
- Pourquoi deux seules ne sont jamais compatibles : une puce est laissée seule quand la suivante est trop loin. Toutes
  celles d'après sont encore plus loin, car la liste est triée. C'est la garantie 3.
- Le tri coûte O(n log n) et le parcours O(n). Comparer chaque puce à toutes les autres demanderait vingt milliards de
  comparaisons pour 200 000 puces.
- Le résultat n'est pas toujours le seul permis : trier par fréquence décroissante, ou former les paires autrement,
  convient aussi. Les tests vérifient les garanties, pas les paires choisies.
