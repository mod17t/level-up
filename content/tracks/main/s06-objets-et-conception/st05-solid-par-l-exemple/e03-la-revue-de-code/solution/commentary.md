- **VipShow** : c'est Liskov. Le code qui vérifie `remaining()` avant de réserver peut vendre au-delà de la jauge.
  Les places VIP sont une règle à part, pas une sous-classe qui ment.
- **exportPdf** : c'est la ségrégation des interfaces. Le contrat `PricingRule` doit rester petit.
- **La branche dans le match partagé** : avant le principe, la conséquence. Un `match` partagé modifié touche tous
  ses utilisateurs ; on vérifie l'effet et on le prouve par un test.
- **GroupDiscount** : la composition existante (`Capped` autour de n'importe quelle règle) est plus réutilisable.
- **La classe de 900 lignes** : on ne bloque pas une MR utile pour une dette ancienne. On la nomme, et on ouvre un
  ticket pour la réduire.
