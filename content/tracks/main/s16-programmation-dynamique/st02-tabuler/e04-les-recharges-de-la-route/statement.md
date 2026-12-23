## Ticket VOL-1424 · Les recharges de la route

Pour les livraisons entre villes, un robot part du kilomètre 0, batterie pleine, et peut parcourir
`autonomie` kilomètres avec une charge. Sur la route, des bornes : `stations` est une liste de couples
`(kilometre, prix)`, triée par kilomètre, avec des kilomètres tous différents, strictement entre 0 et
`destination`. S'arrêter à une borne recharge complètement la batterie et coûte son prix.

Dans `recharges.py`, écris **`plan_de_recharge(stations, destination, autonomie)`** qui renvoie
`(cout_total, arrets)` :

- `arrets` est la liste des kilomètres des bornes où s'arrêter, dans l'ordre de la route ;
- le coût total est le plus petit possible ; à coût égal, le plan fait le moins d'arrêts possible ; s'il reste
  plusieurs plans, n'importe lequel convient ;
- un tronçon de longueur exactement égale à l'autonomie est faisable ;
- `None` si la destination est inaccessible.

Une route compte jusqu'à 2000 bornes. La liste reçue ne doit pas être modifiée.
