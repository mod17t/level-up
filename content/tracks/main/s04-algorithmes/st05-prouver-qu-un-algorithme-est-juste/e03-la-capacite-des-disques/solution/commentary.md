- **La vérification** : pour une capacité donnée, on remplit chaque disque tant que le segment suivant tient,
  puis on passe au disque suivant. Un seul passage, O(n).
- **La monotonie** : si une capacité suffit, toute capacité plus grande suffit (le même remplissage marche
  encore). On cherche donc la **première** capacité qui suffit, par recherche binaire.
- **Les bornes** : `max($sizes)` (un segment ne se coupe pas, rien en dessous ne peut suffire) et
  `array_sum($sizes)` (un seul disque prend tout, ça suffit toujours).
- **L'invariant** : « `$hi` suffit, toute capacité sous `$lo` ne suffit pas ». La boucle s'arrête quand
  `lo == hi` : c'est la réponse. `while ($lo < $hi)` avec `hi = mid` termine, car `mid < hi`.
- **Le coût** : O(n × log(somme)). Avec 100 000 segments de 1 Go au plus, la somme ne dépasse pas 10⁵ × 1 024 ≈ 10⁸ Mo : au plus
  27 passages (log₂ 10⁸ ≈ 27), au lieu d'essayer les capacités une par une jusqu'à une centaine de millions.
