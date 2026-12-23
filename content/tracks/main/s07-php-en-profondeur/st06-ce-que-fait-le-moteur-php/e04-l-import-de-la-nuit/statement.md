## Ticket FLO-600 · L'import de la nuit

Chaque nuit, les boîtiers de télématique envoient un fichier de relevés, de quelques lignes à plusieurs millions :

```
# export du 10/03/2027
AB-123-CD;2027-03-10T08:15:00;48213;active
EF-456-GH;2027-03-10T08:16:30;1200;repair
```

(plaque, date et heure au format `2027-03-10T08:15:00`, kilométrage, statut). Écris la classe `TelemetryImport`
avec une méthode statique `run(iterable $lines): ImportReport`, qui lit les lignes **une seule fois, dans l'ordre**,
et renvoie un rapport.

Pour chaque ligne, numérotée à partir de 1 (toutes les lignes reçues comptent dans la numérotation) :

1. Les espaces autour de la ligne sont ignorés. Une ligne vide ou qui commence par `#` est sautée.
2. **`format`** : la ligne est rejetée si elle n'a pas exactement 4 champs séparés par `;`, si la plaque est vide,
   si la date n'est pas au format indiqué, ou si le kilométrage n'est pas un entier positif écrit en chiffres.
3. **`statut`** : sinon, elle est rejetée si le statut n'est pas une valeur de l'enum `VehicleStatus`.
4. **`compteur`** : sinon, elle est rejetée si son kilométrage est inférieur au dernier relevé **importé** pour la
   même plaque.
5. Sinon, le relevé est importé.

Le rapport contient le nombre de relevés importés, les lignes rejetées (numéro de ligne => motif), et pour chaque
plaque ayant au moins un relevé importé, les kilomètres parcourus entre son premier et son dernier relevé importés.

Le fichier peut faire des millions de lignes, pour quelques centaines de véhicules : la mémoire utilisée ne doit
pas dépendre du nombre de lignes valides.

### Fourni

- `enum VehicleStatus: string` avec les cas `Active = 'active'`, `InRepair = 'repair'`, `Retired = 'retired'`.
- `final readonly class ImportReport`, construite avec `new ImportReport(int $imported, array $rejected,
  array $distances)`, dont les trois propriétés publiques portent ces noms.
