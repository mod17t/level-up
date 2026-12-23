## Ticket VOL-1563 · Les colis déjà vus

Un colis scanné deux fois dans la nuit doit être signalé, mais garder des millions de codes en mémoire coûte
trop cher. Dans `filtre.py`, la classe `FiltreDeBloom` range ses `taille` cases dans un `bytearray` :
la case `p` est le bit `p % 8` de l'octet `p // 8`. Le constructeur et `positions(code)`, qui donne les
`nb_hachages` cases d'un code (toujours les mêmes, d'un lancement à l'autre), sont écrits. Complète :

- **`ajouter(code)`** : met à 1 toutes les cases du code. Chaque appel compte comme un ajout.
- **`peut_contenir(code)`** : `False` si le code n'a certainement jamais été ajouté, `True` sinon.
- **`taux_estime()`** : le taux de faux positifs attendu après `n` ajouts, avec `m = taille` et
  `k = nb_hachages` : `(1 - e^(-k × n / m)) ^ k`. 0 si rien n'a été ajouté.
- **`taille_conseillee(n, taux)`** (une fonction, hors de la classe) : le couple `(taille, nb_hachages)` pour
  ranger `n` codes avec un taux de faux positifs visé : `taille = ⌈-n × ln(taux) / (ln 2)²⌉` et
  `nb_hachages = max(1, round(taille / n × ln 2))`. `ValueError` si `n < 1` ou si `taux` n'est pas
  strictement entre 0 et 1.
