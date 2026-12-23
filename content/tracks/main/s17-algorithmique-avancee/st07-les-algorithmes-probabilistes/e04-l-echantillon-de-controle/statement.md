## Ticket VOL-1564 · L'échantillon de contrôle

Chaque nuit, le contrôle qualité ouvre quelques colis tirés au sort parmi tous ceux qui passent sur le tapis.
Personne ne sait combien de colis passeront, et le flux ne peut être lu qu'une fois. Les contrôleurs veulent
aussi un ordre de visite des quais tiré au sort, pour que personne ne puisse prévoir le prochain contrôle.
Dans `controle.py`, écris :

- **`echantillon(flux, k, rng)`** : `flux` est un itérable qu'on ne peut parcourir qu'une fois. Renvoie une liste
  de `k` éléments tirés au sort sans remise (tous les éléments si le flux en contient moins de `k`), de sorte
  que chaque élément du flux ait la même probabilité d'être choisi. Sans garder tout le flux en mémoire.
  `ValueError` si `k < 0`.
- **`melanger(elements, rng)`** : une **nouvelle** liste contenant les mêmes éléments dans un ordre tiré au
  sort, chacun des ordres possibles ayant la même probabilité. `elements` ne doit pas être modifiée.

`rng` est un générateur `random.Random` : tous les tirages passent par lui (`rng.randrange`, `rng.random`…),
jamais par le module `random` directement, pour que les tests soient reproductibles.
