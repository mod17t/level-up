- Une exception remonte jusqu'au premier `catch` dont la classe lui correspond ; `catch (Exception $e)` correspond à
  presque toutes.
- On n'attrape que ce qu'on sait traiter.
- D'abord ce qui peut échouer, ensuite ce qui modifie l'état ; une règle se vérifie avant d'agir.
