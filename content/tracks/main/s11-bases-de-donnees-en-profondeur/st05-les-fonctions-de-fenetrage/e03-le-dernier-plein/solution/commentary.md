- La CTE numérote les pleins de chaque véhicule du plus récent au plus ancien ; la requête principale garde le
  numéro 1.
- `r.id DESC` en second critère rend le résultat déterministe quand deux pleins ont la même heure.
- La jointure avec `vehicles` part des pleins : un véhicule sans plein n'a aucune ligne numérotée, il disparaît
  naturellement.
- `ROW_NUMBER` plutôt que `RANK` : `RANK` donnerait deux numéros 1 en cas d'égalité complète.
