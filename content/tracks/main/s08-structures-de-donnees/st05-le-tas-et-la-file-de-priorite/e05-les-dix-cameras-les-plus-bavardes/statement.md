## Ticket VIG-740 · Les dix caméras les plus bavardes

Écris la classe `TopCameras` avec une méthode statique `top(iterable $counts, int $k): array`.

- `$counts` produit des paires **nom de caméra => nombre d'événements** (chaque caméra une seule fois). En
  production, c'est un générateur sur des centaines de milliers de caméras.
- Le résultat est la liste des noms des `$k` caméras les plus bavardes, de la plus bavarde à la moins bavarde. À
  nombre égal, les caméras sont rangées par nom, dans l'ordre alphabétique (`strcmp`).
- S'il y a moins de `$k` caméras, toutes sont renvoyées. `$k` vaut 0 : liste vide. `$k` négatif :
  `InvalidArgumentException`.

Contraintes : O(n log k) en temps, et une mémoire qui ne dépend que de k. Ne charge pas tout le flux, ne trie pas
toutes les caméras. Tu peux écrire ton propre tas ou utiliser ceux de la SPL.
