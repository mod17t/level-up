- La validation vit dans `__post_init__` : un `Robot` ou un `Colis` impossible n'existe jamais, et
  `planifier` n'a pas à le revérifier.
- `planifier` transforme d'abord les robots en liste : ils sont parcourus pour chaque colis, et un générateur
  serait vide dès le deuxième.
- L'état qui change (capacité et batterie restantes) vit dans deux dicts locaux : les robots, figés, restent
  intacts, et deux appels ne partagent rien.
- `sorted` (et non `.sort()`) laisse la liste reçue intacte ; la clé `(not urgent, -poids, ident)` exprime
  les trois critères dans l'ordre du ticket.
- Trois listes successives (de la zone, assez forts, possibles) donnent à la fois le choix et la raison du
  refus, dans l'ordre où le ticket les énonce.
- `min` avec une clé à trois critères choisit le robot ; le premier critère se lit dans le plan lui-même.
- Les annotations `Iterable[Robot]` et `-> Plan` disent aux autres équipes ce qu'elles peuvent passer et ce
  qu'elles recevront, et un vérificateur statique les contrôle.
