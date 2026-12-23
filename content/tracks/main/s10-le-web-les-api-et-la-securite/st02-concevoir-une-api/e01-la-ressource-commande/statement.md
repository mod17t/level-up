## Exemple commenté : la ressource commande

L'API d'origine, écrite à la hâte :

```
POST /createOrder            → 200 {"ok": true, "id": 1043}
GET  /getOrder?id=1043       → 200
POST /refundOrder?id=1043    → 200
GET  /getOrder?id=9999       → 200 {"ok": false, "error": "not found"}
POST /createOrder (quantity=0) → 500 <html>…SQLSTATE[23000]: Integrity constraint violation…</html>
```

La version revue :

```
POST /orders                 → 201  Location: /orders/1043
GET  /orders/1043            → 200
POST /orders/1043/refunds    → 201  Location: /orders/1043/refunds/1
GET  /orders/9999            → 404  application/problem+json
POST /orders (quantity=0)    → 422  {"type":"about:blank","title":"Données invalides","status":422,
                                     "errors":{"quantity":"doit être entre 1 et 10"}}
```

Explique les choix.
