- Le préfixe compte les colonnes en égalité depuis la gauche, puis au plus une colonne de plage : c'est la
  descente dans l'arbre.
- Pour le tri, on retire des deux listes les colonnes fixées : elles ont la même valeur sur toutes les lignes
  retenues, donc elles ne changent pas l'ordre. Le reste du `ORDER BY` doit être le début de ce qui reste de
  l'index.
- Une plage ne fixe rien : après `status > …`, `plate` n'est plus rangée globalement.
- La clé primaire est ajoutée aux colonnes disponibles parce qu'InnoDB la range dans chaque index secondaire.
- `'*'` n'est jamais couvert : la table peut gagner des colonnes demain.
