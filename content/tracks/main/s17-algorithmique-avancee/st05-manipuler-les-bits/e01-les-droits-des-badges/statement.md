## Exemple commenté : les droits d'un badge dans un entier

```python
DROITS = ["quai", "tapis", "froid", "nuit"]          # le droit i est le bit i


def masque(noms):
    m = 0
    for nom in noms:
        m |= 1 << DROITS.index(nom)
    return m


def noms(m):
    return [nom for i, nom in enumerate(DROITS) if m >> i & 1]


def retirer(m, nom):
    return m & ~(1 << DROITS.index(nom))


def peut_ouvrir(badge, porte):
    """La porte exige tous ses droits."""
    return (badge & porte) == porte


def sous_equipes(m):
    """Tous les sous-ensembles non vides des droits de m, du plus grand au plus petit."""
    s = m
    while s:
        yield s
        s = (s - 1) & m
```

1. `masque` pose un bit par droit avec `|=` ; un droit répété ne change rien.
2. `noms` lit les bits 0 à 3 avec `m >> i & 1` (le décalage passe avant le `&`).
3. `retirer` efface un bit avec `& ~` : s'il était déjà à 0, rien ne change.
4. `peut_ouvrir` teste l'inclusion : les droits de la porte, gardés par le badge, sont tous là.
5. `sous_equipes` énumère les sous-ensembles avec `(s - 1) & m`, sans jamais passer par un masque étranger.
