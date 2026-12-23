- `et` : un NON-ET suivi d'un NON. Deux inversions s'annulent. C'est le schéma du cours.
- `ou` : le circuit de l'exemple commenté, un NON-ET qui reçoit `non a` et `non b`.
- `ouExclusif` suit la recette. La table a deux lignes à 1 : `a` seule vaut 1, ou `b` seule vaut 1. Un ET reconnaît chaque ligne, un
  OU les réunit. On compte 9 portes NON-ET. Il existe un circuit de 4 portes qui a la même table :
  `m = NonEt(a, b)`, puis `NonEt(NonEt(a, m), NonEt(b, m))`. Le retrouver ligne par ligne est un bon exercice de lecture.
- `selecteur` : l'entrée non choisie passe par un ET avec 0, donc devient 0, et un OU avec 0 recopie l'autre entrée. Le choix ouvre
  une porte et ferme l'autre.
- Le contrôle du câblage regarde chaque fil comme une **colonne** de la table. Écrire `NonEt.de(!a, !b)` donne la bonne table,
  mais la colonne de `!a` n'est sortie d'aucune porte : le test la refuse. Sur une plaquette, ce `!` aurait besoin d'une vraie porte.
