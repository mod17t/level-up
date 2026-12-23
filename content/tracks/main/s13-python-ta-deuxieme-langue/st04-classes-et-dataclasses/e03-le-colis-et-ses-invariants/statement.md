## Ticket VOL-1242 · Le colis et ses invariants

Complète la dataclass figée `Colis` dans `colis.py` (ses champs sont déjà déclarés) :

- `ident` : de la forme `C-` suivi d'au moins un chiffre (`C-7`, `C-1042`), sinon `ValueError("identifiant
  invalide")` ;
- `poids` (kg) : strictement positif et au plus 25, sinon `ValueError("poids invalide")` ;
- `dimensions` : un tuple de **trois** entiers strictement positifs (longueur, largeur, hauteur en cm), sinon
  `ValueError("dimensions invalides")` ;
- `priorite` : 1, 2 ou 3 (par défaut 1), sinon `ValueError("priorité invalide")`.

Les vérifications se font dans cet ordre. Ajoute :

- la propriété `volume_litres` : le produit des dimensions divisé par 1000, arrondi au dixième ;
- la méthode `urgent()` : une **copie** du colis avec la priorité 3 (le colis d'origine ne change pas) ;
- la fonction `ordre_de_chargement(colis)` : les colis triés par priorité décroissante, puis volume
  décroissant, puis identifiant.
