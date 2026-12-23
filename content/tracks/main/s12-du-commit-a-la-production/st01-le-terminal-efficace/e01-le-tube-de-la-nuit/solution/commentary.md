- On construit le tube une commande à la fois, en regardant la sortie à chaque étape.
- Le motif de `grep` s'appuie sur la structure de la ligne (le guillemet avant le statut), pas seulement sur le
  nombre cherché.
- `sort | uniq -c | sort -rn` est la recette du « top » : regrouper, compter, classer.
