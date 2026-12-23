- La dataclass supprime le code répétitif (constructeur, affichage, égalité) et laisse la place aux règles
  métier, dans `__post_init__`.
- Les annotations décrivent les types mais ne les vérifient pas : la validation est explicite.
- Un objet de valeur immuable se « modifie » en créant une copie : aucun autre code ne voit la mission changer
  sous ses pieds.
- `frozen` protège les champs, pas l'intérieur d'une liste : préfère un `tuple` pour les données qui ne doivent
  pas bouger.
