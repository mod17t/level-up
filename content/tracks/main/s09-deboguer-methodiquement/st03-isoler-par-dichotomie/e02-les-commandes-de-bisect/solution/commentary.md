- La copie vient **avant** : dès que Git change de commit, `tests/BonusTest.php` n'existe plus (le test est récent).
- `bad` puis `good` bornent l'intervalle ; `run` mène la recherche seul.
- `refs/bisect/bad` désigne le premier commit mauvais trouvé : on l'inspecte **avant** `reset`, qui efface l'état
  de la session.
- Pièges : déclarer `HEAD` bon inverse le problème ; `git reset --hard` déplace la branche au lieu de chercher ;
  `skip` sert à écarter un commit intestable, pas à borner l'intervalle.
