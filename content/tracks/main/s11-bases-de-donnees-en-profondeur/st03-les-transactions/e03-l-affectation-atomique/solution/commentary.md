- Le constructeur impose `ERRMODE_EXCEPTION` : une écriture ratée ne peut plus passer en silence.
- `inTransaction()` choisit entre deux modes : sa propre transaction, ou un point de sauvegarde dans celle de
  l'appelant.
- Les vérifications et les écritures sont dans le même bloc `try` : un refus métier passe par le même chemin
  d'annulation qu'une erreur SQL.
- Après `ROLLBACK TO`, la marque existe encore : `RELEASE` la retire, sinon chaque appel en ajoute une.
- La validation (`commit` ou `RELEASE`) est hors du `try` : un échec de validation ne déclenche pas un second
  retour en arrière.
