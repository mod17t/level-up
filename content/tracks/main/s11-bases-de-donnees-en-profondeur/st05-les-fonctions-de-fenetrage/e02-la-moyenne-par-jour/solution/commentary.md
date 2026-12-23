- `LAG(r.read_on) OVER w` lit la date du relevé précédent, comme `LAG(r.km)` lisait les kilomètres.
- `DATEDIFF` donne des jours entiers ; la division garde des décimales, `ROUND(…, 1)` les limite à une.
- Sur le premier relevé, `LAG` renvoie `NULL`, et toute opération avec `NULL` donne `NULL` : aucun cas
  particulier à écrire.
- La fenêtre nommée évite de répéter trois fois la même définition, et garantit qu'elle est identique partout.
