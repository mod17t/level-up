- **On part des conducteurs** : `drivers` est à gauche, et ses propres filtres (actif, agence) restent dans le
  `WHERE`, puisqu'ils portent sur la table qu'on veut garder.
- **Le filtre des amendes dans le `ON`** : `f.paid_at IS NULL` placé dans le `WHERE` ferait disparaître le
  conducteur qui a tout payé (toutes ses lignes ont une date). Dans le `ON`, ses amendes payées ne se rattachent
  pas, et il garde une ligne remplie de `NULL` à droite.
- **Compter une colonne de droite** : `COUNT(f.id)` ignore les `NULL` et donne 0 ; `COUNT(*)` donnerait 1 à un
  conducteur sans amende. `COALESCE(SUM(…), 0)` remplace le `NULL` d'une somme vide.
- **Le seuil dans `HAVING`**, sur le même total : c'est une condition sur un groupe. `>=` parce que le ticket dit
  « au moins ».
- **Deux sortes d'entrées** : l'agence et le seuil sont des valeurs, envoyées par `execute`. Le tri est un morceau
  de requête : la saisie sert seulement de clé dans un tableau de fragments écrits par nous, et une clé inconnue
  est refusée avant toute requête.
- **Départage** : à total égal, `d.name` rend l'ordre déterministe (les noms sont uniques).
- **Types** : la conversion `(int)` garantit des entiers quel que soit le pilote ; un total de 4 milliards de
  centimes tient dans un entier PHP de 64 bits.
- **Le seuil lié comme entier** : `bindValue(…, PDO::PARAM_INT)` envoie un nombre. Envoyé comme chaîne par
  `execute([...])`, il serait comparé à la somme sans conversion par SQLite, et aucun groupe ne passerait le seuil.
