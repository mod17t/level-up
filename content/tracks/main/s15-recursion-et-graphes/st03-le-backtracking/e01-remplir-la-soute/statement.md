## Exemple commenté : remplir une soute exactement

```python
def chargements(poids, capacite):
    poids = sorted(poids)
    resultats, choisis = [], []

    def explorer(i, reste):
        if reste == 0:
            resultats.append(list(choisis))
            return
        for j in range(i, len(poids)):
            if poids[j] > reste:
                break
            choisis.append(poids[j])
            explorer(j + 1, reste - poids[j])
            choisis.pop()

    explorer(0, capacite)
    return resultats
```

1. **L'état partiel** : `choisis` (les colis déjà pris) et `reste` (la place restante).
2. **Les choix** : les colis à partir de `i`. L'appel suivant reçoit `j + 1` : un colis déjà considéré ne sera
   jamais repris, ce qui évite les doublons d'ordre.
3. **L'arrêt** : `reste == 0`, on enregistre une **copie** de `choisis`.
4. **Choisir, explorer, annuler** : `append`, appel récursif, `pop`. Après le `pop`, `choisis` est revenu à ce
   qu'il était avant le choix.
5. **L'élagage** : les poids sont triés ; dès qu'un colis dépasse la place restante, les suivants aussi, et
   `break` coupe toute la fin de la boucle.
