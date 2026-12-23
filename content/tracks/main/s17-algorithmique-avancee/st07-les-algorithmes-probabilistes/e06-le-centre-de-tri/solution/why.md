- **Trouver la règle d'un code** : un trie des préfixes. On descend le long du code en retenant la dernière
  règle rencontrée : O(longueur du code). La version naïve compare le code à chaque règle : avec vingt mille
  règles et dix mille colis, deux cents millions de comparaisons.
- **Le quai le moins chargé d'une plage** : un arbre de segments de couples `(charge, quai)`, O(log n) par
  requête et par mise à jour. Parcourir la plage coûte jusqu'à `n` par colis : avec dix mille quais et des
  dizaines de milliers de colis, des centaines de millions d'opérations.
- **Les totaux par plage** : un second arbre de segments, mis à jour en même temps que le premier. Les sommes
  préfixes répondraient en O(1), mais chaque affectation les obligerait à tout recalculer.
- **Ajouter ou retirer une règle** : O(longueur du préfixe) dans le trie, élagage compris.
