## Pourquoi c'est important

Les rapports sont le pain quotidien des applications de gestion : « combien », « combien en tout », « pour
chacun ». Ils combinent trois gestes : une **jointure externe** pour n'oublier personne, un **regroupement** pour
compter et additionner, et des **valeurs par défaut** pour afficher 0 au lieu de rien.

## La jointure externe : n'oublier personne

`LEFT JOIN` garde **toutes** les lignes de la table de gauche, même sans correspondance à droite ; les colonnes de
droite valent alors `NULL`.

```sql
SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;
-- un client sans commande apparaît une fois, avec o.id = NULL
```

Une condition sur la table de **droite** se place dans `ON` : dans `WHERE`, elle s'appliquerait après la jointure
et écarterait les clients sans correspondance, comme une jointure interne.

## Regrouper et agréger

```sql
SELECT c.id, c.name, COUNT(o.id) AS orders, COALESCE(SUM(o.total), 0) AS spent
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.cancelled_at IS NULL
GROUP BY c.id, c.name
HAVING COUNT(o.id) >= 1
ORDER BY spent DESC, c.name;
```

- `GROUP BY` réunit les lignes d'un même client ; chaque colonne affichée est soit regroupée, soit agrégée.
- `COUNT(*)` compte les lignes (la ligne « vide » d'un client sans commande compte pour 1) ; `COUNT(colonne)`
  ignore les `NULL`.
- `SUM`, `AVG`, `MIN`, `MAX` ignorent les `NULL` ; sur aucune valeur, ils renvoient `NULL`.
- `COALESCE(x, 0)` renvoie la première valeur non nulle : 0 quand `x` est `NULL`.
- `HAVING` filtre les **groupes**, après les agrégats ; `WHERE` filtre les **lignes**, avant.

## L'ordre d'exécution, pour s'y retrouver

`FROM` et `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`. C'est pourquoi `WHERE` ne
peut pas utiliser un `COUNT`, alors que `ORDER BY` peut utiliser un alias du `SELECT`.

## Méthode pour un rapport

1. Quelle table donne **une ligne par élément** du rapport (ici, les clients) ? Elle va à gauche.
2. Faut-il garder les éléments sans correspondance ? Si oui, `LEFT JOIN`, avec les filtres de droite dans `ON`.
3. Regroupe par l'identifiant, agrège, remplace les `NULL` par 0.
4. Vérifie sur un cas « sans rien » : apparaît-il, avec 0 ?
