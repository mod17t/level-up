- `itineraire` reprend `dijkstra` en ajoutant `parent`, mis à jour avec la distance, et s'arrête quand
  l'arrivée sort du tas.
- `plus_proche` et `dans_un_rayon` lisent le résultat de `dijkstra` : un seul calcul pour toutes les cibles.
- Comparer des paires `(mètres, cible)` avec `min` règle l'égalité par ordre alphabétique sans code en plus.
- Une cible inconnue du réseau ou inaccessible n'a pas d'entrée dans `dist` : elle est simplement ignorée.
