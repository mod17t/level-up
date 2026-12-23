## Exemple commenté : le journal sans fin

La passerelle envoie les trames en direct (`flux` ne se termine jamais). On veut les trois premières alertes
« batterie faible » :

```python
from itertools import islice


def lire(lignes):
    for ligne in lignes:
        robot, _, charge = ligne.partition(";")
        yield robot, float(charge)


def alertes(trames, seuil=20):
    derniere = {}
    for robot, charge in trames:
        precedente = derniere.get(robot, 100.0)
        if precedente >= seuil > charge:
            yield robot, charge
        derniere[robot] = charge


trames = lire(flux)
for robot, charge in islice(alertes(trames), 3):
    print(f"{robot} passe à {charge} %")
```

1. `lire(flux)` et `alertes(trames)` ne font **rien** à l'appel : ce sont des générateurs.
2. `islice(…, 3)` demande une alerte ; `alertes` demande des trames à `lire`, qui demande des lignes à
   `flux`, jusqu'à trouver une alerte. Puis on recommence, trois fois, et on s'arrête.
3. `derniere` garde la dernière charge vue de chaque robot : c'est l'état du générateur, conservé entre deux
   `yield`. Il ne grossit qu'avec le nombre de robots, pas avec la durée du flux.
4. `precedente >= seuil > charge` n'est vrai qu'au **passage** sous le seuil.
5. Une fois parcouru, un générateur est épuisé : pour relire, il faut en créer un nouveau.
