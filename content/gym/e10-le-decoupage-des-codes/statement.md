## Le découpage des codes

Un code de suivi Volta est la concaténation de **segments** connus (`"FR"`, `"75"`, `"EXP"`…). Les lecteurs
optiques perdent les séparateurs ; l'équipe veut retrouver un découpage avec **le moins de segments possible**.

- `moins_de_segments(code, segments)` reçoit le code (une chaîne) et la liste des segments autorisés (chaînes non
  vides de 20 caractères au plus ; un segment peut servir plusieurs fois).
- Elle renvoie le nombre minimal de segments dont la concaténation donne exactement `code`, `0` pour un code vide,
  ou `-1` si aucun découpage n'existe.
- Codes jusqu'à 5 000 caractères, jusqu'à 2 000 segments.

```python
moins_de_segments("FR75EXP", ["FR", "75", "EXP", "FR7", "5E", "XP"])   # 3 : FR + 75 + EXP
moins_de_segments("FR75", ["FR", "7"])                                # -1
```
