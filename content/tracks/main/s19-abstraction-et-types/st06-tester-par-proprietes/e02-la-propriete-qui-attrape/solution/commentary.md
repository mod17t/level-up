- Sur `[4, 4]`, le tri qui perd les doublons renvoie `[4]` : c'est croissant, stable quand on recommence, et pas plus long.
  Seul le décompte des valeurs le trahit.
- La copie non triée de `[2, 1]` garde les mêmes éléments, en même nombre, et copier une copie ne change rien. Seul
  l'ordre la trahit. Les deux propriétés « croissant » et « mêmes éléments, autant de fois » suffisent ensemble à définir
  un tri.
- `arrondir(3000)` donne 3050 au lieu de 3000. Le résultat est bien un multiple de 50, pas plus petit que x, et l'ordre est
  conservé ; mais 3050 devient 3100 si l'on recommence. L'idempotence attrape ce genre de dérive.
- Un modèle lent et sûr donne la réponse exacte pour chaque entrée tirée : aucune propriété partielle n'en dit autant. La
  vitesse se mesure à part, et un test qui la compare échoue au hasard.
- Sur 10 000 fréquences possibles, une seule montre l'erreur : 1000 essais la tirent environ une fois sur dix, 2000 essais
  environ une fois sur cinq. Tirer 2999, 3000 et 3001 la montre tout de suite.
- Sans graine ni entrée affichée, l'échec est perdu. Le bogue, lui, est toujours là.
- « Pour toute entrée » ne se démontre pas par des essais, à moins de les essayer toutes.
