- `TreeMap` trie les plaquettes par ordre alphabétique ; une `HashMap` les rendrait dans un ordre qui dépend
  des valeurs de hachage, et qui peut changer d'une version de Java à l'autre.
- `computeIfAbsent` crée la liste la première fois qu'une plaquette apparaît, puis renvoie toujours **la**
  liste associée : on y ajoute l'identifiant. `put(…)` renverrait l'ancienne valeur, `null` la première fois,
  et `.add(id)` lèverait `NullPointerException` ; les fois suivantes, il remplacerait la liste et perdrait les
  identifiants déjà rangés.
- `id.split("-")[1]` prendrait le numéro de puce (`0342`), pas la plaquette.
