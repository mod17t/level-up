- **L'ordre.** Deux côtés bien rangés ne suffisent pas. L'arbre de racine 5, avec 9 seul à gauche, a deux côtés qui sont
  des ABR (un nœud seul et un arbre vide), et ce n'est pas un ABR. Il manque une phrase : « les clés du nouveau côté
  gauche sont celles d'avant, plus petites que celle de n, et la clé ajoutée, plus petite elle aussi ». La conclusion
  était vraie, la preuve ne l'était pas.
- **Le compte.** Les h nœuds visités sont recréés, et il faut encore **un** nœud pour la clé neuve : h + 1 au plus.
  Vérifie avec l'arbre vide : h = 0, et un nœud est créé.
- **Changer une valeur.** `f` est recréé, donc `d` aussi (il pointait vers `f`), donc `m` aussi. `b` et tout le côté droit
  sont partagés.
- **Les valeurs.** Les nœuds ne changent pas, mais une `ArrayList` rangée dans un nœud peut changer de contenu, et toutes
  les versions qui partagent ce nœud le verront. L'immuabilité doit aller jusqu'au bout, valeurs comprises.
- **Le retrait.** Avec b et d à gauche de m, la plus petite est b : mise à la racine, elle aurait d à sa gauche, alors que d
  est plus grande. Il faut la plus **grande** clé de gauche, ou la plus petite de **droite**.
- **La mémoire.** 10 000 × 13 = 130 000 nœuds. En recopiant : 10 000 × 4 000 = 40 000 000, soit trois cents fois plus.
