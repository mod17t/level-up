## Les caméras muettes

Chaque caméra envoie un signal de vie, horodaté dans `last_seen_at`. Une caméra qui n'a **jamais** émis a
`last_seen_at` à `NULL`. Le technicien de garde veut la liste des caméras muettes au 1ᵉʳ décembre 2026 à 8 h.

- Colonnes, dans l'ordre : `name`, `site`.
- Les caméras dont le dernier signal est **antérieur** au `2026-12-01 08:00:00`, ou qui n'ont jamais émis.
- Par site, puis par nom.

```sql
cameras(id INT, name VARCHAR(30), site VARCHAR(30), last_seen_at DATETIME NULL)
```
