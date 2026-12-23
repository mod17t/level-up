- **Extrait 1** : trois raisons de changer (le calcul du total, le HTML, l'envoi). On ne peut pas tester le total
  sans envoyer un e-mail.
- **Extrait 2** : une scène en plein air n'a ni parking ni traiteur, mais l'interface l'oblige à faire semblant. Des
  interfaces plus petites (`HasSeats`, `HasParking`) évitent ces méthodes vides.
- **Extrait 3** : `new DateTimeImmutable()` lit l'heure système ; le résultat change selon le moment du test.
- **Extrait 4** : un format de plus, et la fonction change. Une interface `LineExporter` par format, ou une table
  de formats reçue en paramètre, ferme la fonction à la modification.
- **Extrait 5** : un code qui reçoit un `Show` et appelle `book` s'attend à une réservation, pas à une exception
  pour un spectacle « pas plein ». La sous-classe change le contrat : la substituer à `Show` casse ce code. Un
  spectacle archivé n'est pas un spectacle réservable ; mieux vaut un autre type, ou un état vérifié avant la vente.
- En revue, le commentaire utile décrit le **risque** (« impossible à tester pour un jour précis ») et **propose**
  une piste. Le nom du principe seul n'apprend rien à l'auteur.
