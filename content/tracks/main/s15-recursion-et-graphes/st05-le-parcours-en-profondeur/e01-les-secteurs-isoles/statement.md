## Exemple commenté : les secteurs du réseau

```python
RESEAU = {
    "depot": ["gare"],
    "gare": ["depot", "parc"],
    "parc": ["gare"],
    "ile": ["phare"],
    "phare": ["ile"],
    "quai": [],
}


def secteurs(graphe):
    vus, resultat = set(), []
    for depart in graphe:
        if depart in vus:
            continue
        vus.add(depart)
        secteur, pile = [], [depart]
        while pile:
            sommet = pile.pop()
            secteur.append(sommet)
            for voisin in graphe[sommet]:
                if voisin not in vus:
                    vus.add(voisin)
                    pile.append(voisin)
        resultat.append(sorted(secteur))
    return resultat
```

1. La boucle extérieure parcourt tous les carrefours ; elle ne lance un parcours que depuis ceux que les
   parcours précédents n'ont pas atteints. Chaque lancement découvre **un** secteur entier.
2. Le parcours est un parcours en profondeur avec une pile explicite : `pop` sort le dernier ajouté.
3. `vus` est partagé entre tous les parcours : un carrefour n'est visité qu'une fois en tout.
4. Un carrefour sans voisin (`quai`) forme un secteur à lui seul.
