## Ticket SIL-1625 · La plaquette qui ne fuit pas

Une plaquette porte au plus `capacite` puces, toutes d'identifiants différents. L'ancienne version exposait
sa liste interne, et un outil du banc y ajoutait des puces sans passer par les vérifications. Écris la classe
`Plaquette` (le record `Puce` et l'enum `Categorie` de « La fiche d'une puce » sont fournis) :

- `new Plaquette(reference, capacite)` : une référence `null` ou vide lève `IllegalArgumentException`
  (`référence vide`), une capacité nulle ou négative aussi (`capacité invalide : <capacité>`).
- `reference()` et `capacite()` renvoient ce qui a été donné au constructeur.
- `ajouter(puce)` ajoute une puce à la fin. Une puce dont l'identifiant est déjà sur la plaquette lève
  `IllegalArgumentException` (`puce en double : <identifiant>`) ; une plaquette pleine lève
  `IllegalStateException` (`plaquette pleine : <référence>`). La puce en double est vérifiée en premier.
- `puces()` renvoie les puces dans l'ordre d'ajout. La liste renvoyée refuse toute modification (ajout, retrait,
  remplacement : `UnsupportedOperationException`), et elle ne change pas quand on ajoute ensuite une puce à la
  plaquette.
- `nombre(categorie)` renvoie le nombre de puces de cette catégorie.
