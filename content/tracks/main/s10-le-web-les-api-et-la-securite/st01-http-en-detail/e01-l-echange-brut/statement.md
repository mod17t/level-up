## Exemple commenté : l'échange brut

Un revendeur commande deux places. Voici l'échange exact, octet par octet (`␍␊` marque la fin de chaque ligne) :

```
POST /orders HTTP/1.1␍␊
Host: api.scene.example␍␊
Content-Type: application/json␍␊
Content-Length: 25␍␊
␍␊
{"event":42,"quantity":2}
```

```
HTTP/1.1 201 Created␍␊
Location: /orders/1043␍␊
Content-Type: application/json␍␊
Content-Length: 35␍␊
␍␊
{"id":1043,"event":42,"quantity":2}
```

- `POST /orders` : on crée une ressource dans la collection des commandes.
- `Content-Length: 25` : le corps fait 25 octets ; la ligne vide sépare en-têtes et corps.
- `201 Created` et `Location` : la commande existe, voici son adresse.

Explique l'échange.
