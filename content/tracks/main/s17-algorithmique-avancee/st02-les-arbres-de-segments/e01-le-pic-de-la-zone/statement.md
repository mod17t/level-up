## Exemple commenté : le pic de charge d'une zone

Le chef d'équipe veut la plus forte charge d'une zone de quais, alors que les charges changent sans cesse :

```python
class ArbreMax:
    NEUTRE = float("-inf")

    def __init__(self, charges):
        self.n = n = len(charges)
        self.arbre = [self.NEUTRE] * n + list(charges)
        for i in range(n - 1, 0, -1):
            self.arbre[i] = max(self.arbre[2 * i], self.arbre[2 * i + 1])

    def modifier(self, quai, charge):
        i = quai + self.n
        self.arbre[i] = charge
        while i > 1:
            i //= 2
            self.arbre[i] = max(self.arbre[2 * i], self.arbre[2 * i + 1])

    def pic(self, g, d):
        """La plus forte charge des quais g <= quai < d."""
        resultat = self.NEUTRE
        g += self.n
        d += self.n
        while g < d:
            if g % 2 == 1:
                resultat = max(resultat, self.arbre[g])
                g += 1
            if d % 2 == 1:
                d -= 1
                resultat = max(resultat, self.arbre[d])
            g //= 2
            d //= 2
        return resultat
```

1. C'est l'arbre de sommes du cours, où `+` est devenu `max` et `0` est devenu `-inf` : le maximum est
   associatif, et `-inf` ne change aucun maximum.
2. Le constructeur remplit les nœuds internes de droite à gauche ; la case 0 ne sert jamais.
3. `modifier` recalcule chaque ancêtre à partir de ses **deux enfants** : une charge qui baisse fait baisser le
   pic si c'était elle.
4. `pic` suit exactement le schéma de la somme ; une plage vide rend le neutre.
