## Exemple commenté : le décorateur qui chronomètre

La passerelle veut signaler les envois d'ordres trop lents, sans toucher au code de chaque fonction :

```python
import functools
import time


def chronometre(seuil=1.0):
    def decorateur(fonction):
        @functools.wraps(fonction)
        def enveloppe(*args, **kwargs):
            debut = time.perf_counter()
            try:
                return fonction(*args, **kwargs)
            finally:
                duree = time.perf_counter() - debut
                if duree > seuil:
                    print(f"lent : {fonction.__name__} ({duree:.2f} s)")
        return enveloppe
    return decorateur


@chronometre(seuil=0.5)
def envoyer_ordre(robot, ordre, *, priorite=1):
    """Envoie un ordre de mission à un robot."""
    ...
```

Lu de l'extérieur vers l'intérieur :

1. `chronometre(seuil=0.5)` est appelé **une fois**, à la définition. Il renvoie `decorateur`, qui se souvient
   de `seuil` (une fermeture).
2. `decorateur(envoyer_ordre)` renvoie `enveloppe` : à partir de là, le nom `envoyer_ordre` désigne
   l'enveloppe.
3. À chaque appel, l'enveloppe reçoit les arguments tels quels (`*args, **kwargs`), appelle la vraie fonction
   et **renvoie** son résultat.
4. Le `finally` mesure la durée même si l'envoi lève une exception, qui continue son chemin.
5. `functools.wraps` recopie le nom et la docstring : `envoyer_ordre.__name__` reste `"envoyer_ordre"`.
