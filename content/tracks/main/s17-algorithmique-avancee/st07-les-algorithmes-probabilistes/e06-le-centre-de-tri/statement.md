## Ticket VOL-1500 · Le centre de tri

Le centre de tri ouvre cette nuit. Chaque colis porte un code (une chaîne, par exemple `"75011-B-0042"`), et
des **règles de routage** disent vers quelle plage de quais l'envoyer selon le début de son code. Quand
plusieurs règles conviennent, c'est la plus précise qui gagne : celle dont le préfixe est le plus long. Dans
cette plage, le colis va au quai **le moins chargé**.

Dans `centre.py`, écris la classe `CentreDeTri` :

- **`CentreDeTri(nb_quais)`** : des quais numérotés de `0` à `nb_quais - 1`, tous à charge 0, et aucune règle.
  `ValueError` si `nb_quais < 1`.
- **`ajouter_regle(prefixe, g, d)`** : les codes qui commencent par `prefixe` vont aux quais `g <= quai < d`.
  Une règle de même préfixe est remplacée. Le préfixe vide est permis : il convient à tous les codes.
  `ValueError` si la plage est vide ou sort des quais existants ; rien ne change alors.
- **`retirer_regle(prefixe)`** : retire la règle de ce préfixe et renvoie `True`, ou `False` s'il n'y en avait pas.
- **`plage(code)`** : le couple `(g, d)` de la règle la plus précise pour ce code, ou `None` si aucune ne convient.
- **`affecter(code, colis=1)`** : envoie `colis` colis (un entier, au moins 1) au quai le moins chargé de la
  plage du code (le plus petit numéro à charge égale) et renvoie ce quai ; `None` si aucune règle ne
  convient, et rien ne change alors. `ValueError` si `colis < 1`.
- **`liberer(quai, colis)`** : retire `colis` colis d'un quai (le camion est parti). `ValueError` si le quai
  n'en a pas autant, ou si `colis < 1` ; rien ne change alors.
- **`charge(quai)`** et **`total(g, d)`** : la charge d'un quai, et le total des quais `g <= quai < d`.

Le centre peut compter des dizaines de milliers de quais et de règles, et chaque nuit voit passer des
dizaines de milliers d'affectations : aucune opération ne doit parcourir tous les quais ni toutes les règles.
Les codes font au plus une trentaine de caractères.
