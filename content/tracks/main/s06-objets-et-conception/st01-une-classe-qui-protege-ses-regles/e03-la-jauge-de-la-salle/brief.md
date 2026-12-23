- Un invariant se vérifie à la construction et dans chaque méthode qui modifie l'état.
- Un argument interdit en soi lève une `InvalidArgumentException` ; une règle métier qui refuse la demande lève une
  `DomainException`.
- Une entité garde son état dans des propriétés privées : seules ses méthodes y touchent.
