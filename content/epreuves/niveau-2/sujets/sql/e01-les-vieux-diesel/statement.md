## Les vieux diesel

Le gestionnaire prépare le renouvellement du parc : les véhicules **diesel** mis en circulation **avant 2018** partent en
priorité.

- Colonnes : `plate`, `year`.
- Seulement les véhicules dont `fuel` vaut `diesel` et dont l'année est strictement inférieure à 2018.
- Par année croissante, puis par immatriculation.

```sql
vehicles(id INT, plate VARCHAR(12), fuel VARCHAR(12), year INT)
```
