## Le pont avec PHP

Tu sais déjà programmer : variables, fonctions, conditions, boucles, tableaux, exceptions, tests. Python a les
mêmes idées, avec une syntaxe plus sobre et quelques règles différentes. Le danger n'est pas ce qui est
nouveau, mais ce qui **ressemble** à PHP et se comporte autrement.

## La syntaxe en une page

```python
def niveau(charge: float) -> str:
    """Classe une charge de batterie."""
    if charge < 20:
        return "faible"
    elif charge < 60:
        return "moyen"
    return "bon"


for robot, charge in [("R-07", 82.0), ("R-12", 14.5)]:
    print(f"{robot} : {niveau(charge)} ({charge:.0f} %)")
```

- `def`, deux-points, puis le corps **indenté de quatre espaces** : pas d'accolades, pas de `;`, pas de `$` ;
- `elif` au lieu de `elseif` ; `and`, `or`, `not` au lieu de `&&`, `||`, `!` ;
- la docstring (chaîne juste sous `def`) documente la fonction ;
- `for x in collection` remplace `foreach` ; `range(5)` donne 0, 1, 2, 3, 4 ;
- les annotations (`: float`, `-> str`) documentent, mais **ne sont pas vérifiées** à l'exécution.

## Les pièges de la traduction

| Écrit en PHP | Traduit trop vite | Ce qui se passe en Python |
|---|---|---|
| `if ($code)` avec `"0"` | `if code:` | `"0"` est vrai |
| `intdiv(-7, 2)` = -3 | `-7 // 2` | -4 : `//` arrondit vers le bas |
| `round(2.5)` = 3 | `round(2.5)` | 2 : arrondi au pair le plus proche |
| `$a['x'] ?? 0` | `a['x']` | `KeyError` si la clé manque ; on écrit `a.get('x', 0)` |
| `"R-" . 7` | `"R-" + 7` | `TypeError` ; on écrit `f"R-{7}"` |
| `$copie = $tableau;` (copie) | `copie = liste` | la **même** liste, deux noms |

Le dernier mérite qu'on s'y arrête : en PHP, affecter un tableau le copie ; en Python, une variable est une
étiquette posée sur un objet. Deux étiquettes, un seul objet.

## Les exceptions

Python préfère essayer puis traiter l'échec (« plus facile de demander pardon que la permission ») :

```python
try:
    km = float(champ)
except ValueError:
    invalides.append(numero)
```

`float("1,8")` lève `ValueError` (la virgule n'est pas un séparateur décimal pour Python), comme `float("")`.
On attrape le type précis, jamais un `except:` nu qui avalerait aussi les erreurs de programmation.

## Lancer et tester

Un fichier `.py` est un module : `from rapport import resumer` l'importe. Ici, tes fonctions sont exécutées par
des tests `unittest`, l'équivalent de PHPUnit, que tu écriras toi-même à la dernière étape.
