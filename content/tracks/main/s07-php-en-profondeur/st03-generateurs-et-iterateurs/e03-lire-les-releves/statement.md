## Ticket FLO-621 · Lire les relevés

Complète `TelemetryParser::parse(iterable $lines): Generator` (ci-contre). Chaque ligne a la forme :

```
AB-123-CD;2027-03-10T08:15:00;48213;active
```

(plaque, date et heure, kilométrage, statut). Pour chaque ligne utile, le générateur produit un `Reading`, avec
comme **clé le numéro de la ligne** dans le flux (la première ligne reçue est la ligne 1).

- Les espaces et retours à la ligne autour d'une ligne sont ignorés.
- Les lignes vides et celles qui commencent par `#` (commentaires) sont sautées, mais comptent dans la numérotation.
- Une ligne qui n'a pas exactement 4 champs, ou dont le kilométrage n'est pas un entier positif écrit en chiffres,
  lève une `InvalidArgumentException` dont le message contient `ligne N` (N, son numéro).
- Le flux peut être énorme : l'analyse doit produire chaque relevé **dès que sa ligne est lue**, sans lire la suite.

Fourni : `Reading`, une classe `readonly` construite avec `new Reading(string $plate, DateTimeImmutable $at,
int $km, string $status)`.
