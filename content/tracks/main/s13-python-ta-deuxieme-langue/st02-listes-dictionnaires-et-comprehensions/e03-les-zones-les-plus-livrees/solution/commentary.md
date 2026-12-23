- Le filtre est **dans** le générateur passé à `Counter` : seules les livraisons réussies sont comptées.
- `most_common(n)` renverrait des paires `(zone, nombre)` et départagerait les égalités par ordre de première
  apparition, pas par ordre alphabétique : d'où le tri explicite.
- `-paire[1]` : le plus grand nombre d'abord ; `paire[0]` : la zone pour départager.
- Le dépaquetage `for zone, _ in …` nomme ce qu'on garde ; `_` signale ce qu'on ignore.
