## Exemple commenté : un tableau qui grandit et rétrécit

Le centre de tri garde ses colis en attente dans un tableau de capacité fixe, qu'il faut agrandir quand il
est plein. Voici comment `list` le fait, en miniature :

```python
class Tableau:
    def __init__(self):
        self.capacite, self.taille = 1, 0
        self.cases = [None]
        self.recopies = 0

    def _reserver(self, capacite):
        nouvelles = [None] * capacite
        for i in range(self.taille):
            nouvelles[i] = self.cases[i]
        self.recopies += self.taille
        self.cases, self.capacite = nouvelles, capacite

    def ajouter(self, x):
        if self.taille == self.capacite:
            self._reserver(2 * self.capacite)
        self.cases[self.taille] = x
        self.taille += 1

    def retirer(self):
        self.taille -= 1
        x = self.cases[self.taille]
        self.cases[self.taille] = None
        if self.capacite > 1 and self.taille <= self.capacite // 4:
            self._reserver(self.capacite // 2)
        return x
```

1. `ajouter` est O(1) sauf quand le tableau est plein : `_reserver` recopie alors les `taille` éléments.
2. La capacité **double** : après un agrandissement, il faudra autant d'ajouts qu'il y a d'éléments avant le
   suivant. Ces ajouts bon marché « paient » la prochaine recopie.
3. `retirer` divise la capacité par deux quand il ne reste qu'**un quart** d'éléments : après ce
   rétrécissement, le tableau est à moitié plein, loin des deux seuils.
4. Le compteur `recopies` mesure le seul travail coûteux : c'est lui qu'on borne.
