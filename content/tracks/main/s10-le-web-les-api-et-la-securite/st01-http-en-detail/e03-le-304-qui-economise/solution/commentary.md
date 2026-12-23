- `If-None-Match` est une **liste** : on la découpe sur les virgules, on enlève les espaces, et une seule
  correspondance suffit.
- La comparaison faible retire `W/` des deux côtés. Les guillemets font partie de l'empreinte : `abc` et `"abc"`
  sont différents.
- `*` correspond à toute version existante.
- Le 304 n'a pas de corps : le client réutilise sa copie. `HEAD` renvoie les mêmes en-têtes qu'un `GET`, sans le
  corps, et `Content-Length` annonce ce que le `GET` aurait envoyé.
- `Cache-Control: no-cache` ne veut pas dire « ne pas garder » (c'est `no-store`) : la copie est gardée, mais
  revalidée à chaque fois, et c'est cette revalidation qui donne des 304.
