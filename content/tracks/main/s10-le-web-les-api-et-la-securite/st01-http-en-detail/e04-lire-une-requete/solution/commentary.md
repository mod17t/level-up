La passerelle refuse tout ce que deux lecteurs pourraient comprendre différemment :

- **Deux longueurs différentes**, une longueur non numérique, ou `Transfer-Encoding` : le proxy et la passerelle
  pourraient couper le corps à deux endroits, et ce qui dépasse devient une requête cachée.
- **Un espace avant les deux-points** : certains serveurs l'ignorent, d'autres non ; `Content-Length : 5` serait
  une longueur pour l'un, un en-tête inconnu pour l'autre. Le motif de nom d'en-tête l'interdit.
- **Host répété** : quel site sert-on ? Deux réponses possibles, donc aucune.

Les détails qui comptent :

- Le corps se lit en **octets** (`strlen`, `substr`) : `Content-Length` est un nombre d'octets, pas de lettres.
- `\z` dans les motifs : avec `$`, un saut de ligne final passerait (`"5\n"`).
- `parse_str` transforme les noms (`user.name` devient `user_name`, `tags[]` devient un tableau) : une lecture
  explicite garde ce que le client a envoyé.
- `strpos(..., "\r\n\r\n")` trouve la **première** ligne vide : un corps qui en contient une n'est pas coupé.
