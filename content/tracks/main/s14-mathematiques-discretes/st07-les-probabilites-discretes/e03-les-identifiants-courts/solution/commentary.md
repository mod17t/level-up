- **Collisions moyennes** : le nombre de paires égales est une somme de C(n, 2) indicatrices, une par paire,
  chacune d'espérance 1/q. La linéarité donne `C(n, 2) / q`, sans s'occuper des dépendances entre paires.
- **Probabilité exacte** : par complément. Les affectations sans collision sont les suites de n identifiants
  distincts, `q (q − 1) … (q − n + 1)`, sur `qⁿ` affectations. Construire la fraction **une seule fois** à la
  fin évite de simplifier des fractions géantes à chaque étape. Si `n > q`, un facteur nul donne 1 : c'est le
  principe des tiroirs.
- **Premier risque** : on prolonge le produit d'un facteur à chaque colis, au lieu de tout recalculer :
  O(n) en tout, environ 77 000 tours pour 2³². En flottants, l'erreur relative cumulée reste de l'ordre de
  10⁻¹¹, bien en dessous de l'écart au seuil.
- **Attente complète** : après avoir vu i valeurs, chaque tirage en apporte une nouvelle avec probabilité
  (q − i)/q, donc en moyenne q/(q − i) tirages. La linéarité additionne ces q attentes : `q × H_q`.
