- Un dict `identifiant → robot` donne l'accès direct, la détection des doublons et le retrait en une ligne.
- Le constructeur passe par `ajouter` : une seule règle de doublon, écrite une fois.
- `__iter__` est un générateur trié : l'ordre ne dépend pas de l'historique des ajouts.
- `__contains__` accepte un robot ou un identifiant, et répond `False` pour le reste au lieu de lever une
  erreur : `42 in flotte` doit rester une question légitime.
- `affecter` vérifie tout **avant** de modifier : en cas de refus, la flotte n'a pas bougé.
