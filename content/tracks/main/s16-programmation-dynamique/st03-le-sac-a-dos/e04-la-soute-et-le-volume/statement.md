## Ticket VOL-1434 · La soute et le volume

Les nouvelles soutes sont limitées en poids **et** en volume. Et pour réapprovisionner les casiers de quartier,
on choisit des modèles de colis standard disponibles en quantité illimitée. Dans `soute.py`, écris :

- **`chargement_double(colis, poids_max, volume_max)`** : `colis` est une liste de `(nom, poids, volume,
  valeur)`, chaque colis est unique. Renvoie `(valeur, noms)` : la meilleure valeur totale sans dépasser ni le
  poids ni le volume, et les noms des colis choisis, dans l'ordre de la liste.
- **`reassort(modeles, capacite)`** : `modeles` est une liste de `(nom, poids, valeur)`, chaque modèle pouvant
  être pris autant de fois que voulu. Renvoie `(valeur, quantites)` : la meilleure valeur totale sans dépasser
  la capacité, et un dict `{nom: quantité}` qui ne contient que les modèles pris au moins une fois.

Tout est entier, poids et volumes strictement positifs. S'il y a plusieurs solutions optimales, n'importe
laquelle convient. Jusqu'à 40 colis avec 60 kg et 60 litres, et jusqu'à 30 modèles avec une capacité de
10 000. Les listes reçues ne doivent pas être modifiées.
