---
title: Les décorateurs
level: 3
kind: conceptual
minutes: 6
summary: Un décorateur est une fonction qui reçoit une fonction et en renvoie une autre ; il ajoute un comportement (mesure, cache, nouvelle tentative) sans toucher au code décoré.
seeAlso: [python.fonctions, conception.composition]
---
## Ce que fait le @

```python
@chronometre
def planifier(lot): ...
```

est exactement :

```python
def planifier(lot): ...
planifier = chronometre(planifier)
```

## Écrire un décorateur

```python
import functools, time

def chronometre(fonction):
    @functools.wraps(fonction)          # garde le nom et la docstring de la fonction décorée
    def enveloppe(*args, **kwargs):
        debut = time.perf_counter()
        try:
            return fonction(*args, **kwargs)
        finally:
            duree = time.perf_counter() - debut
            print(f"{fonction.__name__} : {duree:.3f} s")
    return enveloppe
```

- `*args, **kwargs` : l'enveloppe accepte n'importe quels arguments et les transmet tels quels ;
- elle **renvoie** le résultat de la fonction (l'oublier fait renvoyer `None` à tout le monde) ;
- sans `functools.wraps`, `planifier.__name__` vaudrait `"enveloppe"` : journaux et outils s'y perdent.

## Un décorateur avec des paramètres

`@reessayer(fois=3)` appelle d'abord `reessayer(fois=3)`, qui doit renvoyer le décorateur. D'où trois
niveaux :

```python
def reessayer(fois):
    def decorateur(fonction):
        @functools.wraps(fonction)
        def enveloppe(*args, **kwargs):
            ...
        return enveloppe
    return decorateur
```

## Ceux de la bibliothèque standard

- `@functools.lru_cache(maxsize=128)` : mémorise les résultats selon les arguments (qui doivent être hachables) ;
- `@property`, `@staticmethod`, `@classmethod` dans les classes ;
- `@dataclass` sur une classe (voir les classes).

Un décorateur sert aux préoccupations **transversales** : mesure, cache, journal, contrôle d'accès, nouvelle
tentative. La règle métier, elle, reste dans la fonction.
