## Exemple commenté : trier les colis par adresse

Les colis arrivent dans l'ordre des scans ; chaque colis est un couple `(adresse, code)`. Les robots doivent les
livrer par adresse croissante, et **à adresse égale, dans l'ordre des scans**.

```python
def fusionner(gauche, droite):
    """Fusionne deux listes triées par adresse (stable : à égalité, gauche d'abord)."""
    resultat, i, j = [], 0, 0
    while i < len(gauche) and j < len(droite):
        if gauche[i][0] <= droite[j][0]:
            resultat.append(gauche[i])
            i += 1
        else:
            resultat.append(droite[j])
            j += 1
    resultat.extend(gauche[i:])
    resultat.extend(droite[j:])
    return resultat


def tri_fusion(colis):
    """Une nouvelle liste triée par adresse ; colis n'est pas modifiée."""
    if len(colis) <= 1:
        return list(colis)
    milieu = len(colis) // 2
    return fusionner(tri_fusion(colis[:milieu]), tri_fusion(colis[milieu:]))
```

1. **Le cas de base** : 0 ou 1 colis, déjà trié. On renvoie une copie pour ne jamais modifier l'entrée.
2. **Diviser** : deux moitiés, de tailles égales à un près.
3. **Régner** : chaque moitié est triée par un appel récursif, qu'on suppose juste (récurrence).
4. **Combiner** : la fusion à deux pointeurs, en O(n), garde l'ordre des scans à adresse égale.
5. **La profondeur** : log₂ n niveaux, une vingtaine pour un million de colis, bien sous la limite de Python.
