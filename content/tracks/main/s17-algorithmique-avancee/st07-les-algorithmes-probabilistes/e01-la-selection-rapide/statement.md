## Exemple commenté : la médiane des délais, sans trier

Le centre de tri veut le délai médian de livraison parmi des centaines de milliers de colis, plusieurs fois
par heure. Trier coûte O(n log n) ; la **sélection rapide** se contente de O(n) en espérance :

```python
def k_ieme(valeurs, k, rng):
    """Le k-ième plus petit élément de valeurs (k = 0 pour le minimum)."""
    if not 0 <= k < len(valeurs):
        raise IndexError("rang hors de la liste")
    candidats = list(valeurs)
    while True:
        pivot = candidats[rng.randrange(len(candidats))]
        petits = [v for v in candidats if v < pivot]
        egaux = sum(1 for v in candidats if v == pivot)
        if k < len(petits):
            candidats = petits
        elif k < len(petits) + egaux:
            return pivot
        else:
            k -= len(petits) + egaux
            candidats = [v for v in candidats if v > pivot]
```

1. Le pivot est tiré au hasard parmi les candidats, avec le générateur `rng` reçu en paramètre.
2. Les candidats se rangent en trois groupes : plus petits, égaux, plus grands que le pivot. Le rang cherché
   tombe dans exactement un groupe.
3. Si c'est le groupe des égaux, le pivot est la réponse. Sinon, on continue dans un seul groupe, et `k`
   devient le rang à l'intérieur de ce groupe.
4. La boucle remplace la récursion : aucune limite de profondeur, même sur une très grande liste.
5. `valeurs` n'est jamais modifiée : on travaille sur des listes neuves.
