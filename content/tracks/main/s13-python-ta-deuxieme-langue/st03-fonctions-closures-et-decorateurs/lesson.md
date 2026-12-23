## Le pont avec PHP

En PHP, tu as passé des fonctions anonymes à `array_filter` et `usort`, et capturé des variables avec
`use ($x)` ou `fn() =>`. En Python, **toute** fonction est une valeur : une `def` comme une `lambda` se range
dans une variable, se passe, se renvoie. C'est la base des fermetures et des décorateurs.

## Des paramètres explicites

```python
def envoyer(robot, ordre, *, priorite=1, delai=5.0):
    ...

envoyer("R-07", ordre, priorite=3)
```

Après `*`, les paramètres sont **nommés obligatoirement** : `envoyer("R-07", ordre, 3)` est refusé. Un booléen
ou un nombre perdu au milieu d'un appel ne se lit pas ; nommé, il se lit tout seul.

## Les fonctions comme briques

```python
def poids_max(limite):
    def regle(colis):
        return colis["poids"] <= limite
    return regle

regles = {"poids": poids_max(25), "zone": lambda c: c["zone"] in {"gare", "nord"}}
echecs = [nom for nom, regle in regles.items() if not regle(colis)]
```

`poids_max(25)` **fabrique** une règle : la fonction intérieure garde `limite` après le retour de
`poids_max`. C'est une **fermeture**. Ajouter une règle, c'est ajouter une entrée au dict : plus de `elif`.

Pour **modifier** une variable capturée, il faut `nonlocal` :

```python
def compteur():
    n = 0
    def suivant():
        nonlocal n
        n += 1
        return n
    return suivant
```

## Deux pièges à connaître

- **Le défaut modifiable** : `def f(lot=[])` crée la liste une seule fois ; tous les appels la partagent.
  On écrit `lot=None` puis `if lot is None: lot = []`.
- **La liaison tardive** : une fermeture lit la variable au moment de l'**appel**, pas de sa création.
  `[lambda: i for i in range(3)]` donne trois fonctions qui renvoient `2`.

## Les décorateurs

Un décorateur reçoit une fonction et renvoie une fonction qui la remplace :

```python
def journalise(fonction):
    @functools.wraps(fonction)
    def enveloppe(*args, **kwargs):
        print(f"→ {fonction.__name__}{args}")
        return fonction(*args, **kwargs)
    return enveloppe

@journalise
def envoyer(robot, ordre): ...
```

Trois règles : l'enveloppe accepte n'importe quels arguments (`*args, **kwargs`), **renvoie** le résultat, et
porte `@functools.wraps` pour garder le nom et la docstring. Avec des paramètres (`@reessayer(fois=3)`), il
faut un niveau de plus : une fonction qui reçoit les paramètres et renvoie le décorateur.

Un décorateur porte une préoccupation **transversale** (mesure, journal, cache, nouvelle tentative) ; la règle
métier reste dans la fonction décorée.
