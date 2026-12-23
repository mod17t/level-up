---
title: De PHP à Python
level: 3
kind: conceptual
minutes: 7
summary: Ce qui change en passant de PHP à Python — l'indentation, les types, la vérité des valeurs, la division, les chaînes formatées et les exceptions — et ce qui ne change pas.
seeAlso: [php.syntaxe-moderne, python.collections]
---
## Le même programme

```php
function total(array $pleins): float {
    $somme = 0.0;
    foreach ($pleins as $p) {
        if ($p['litres'] > 0) { $somme += $p['litres']; }
    }
    return $somme;
}
```

```python
def total(pleins: list[dict]) -> float:
    somme = 0.0
    for p in pleins:
        if p["litres"] > 0:
            somme += p["litres"]
    return somme
```

Pas de `$`, pas de `;`, pas d'accolades : **l'indentation est la syntaxe**. Un bloc commence après `:` et
dure tant que les lignes sont indentées de la même façon (quatre espaces, jamais de tabulation mélangée).

## Les types

| PHP | Python | Attention |
|---|---|---|
| `null` | `None` | on le teste avec `is None`, pas `== None` |
| `true` / `false` | `True` / `False` | majuscule |
| `array` liste | `list` : `[1, 2]` | |
| `array` associatif | `dict` : `{"a": 1}` | une clé absente lève `KeyError` (pas de `null` silencieux) |
| `"a" . "b"` | `"a" + "b"` | `"a" + 1` lève `TypeError` : pas de conversion implicite |
| `strlen($s)`, `count($a)` | `len(s)`, `len(a)` | une seule fonction |
| `intdiv(7, 2)` | `7 // 2` | `7 / 2` vaut toujours `3.5` ; `-7 // 2` vaut `-4` (arrondi vers le bas) |

Python est **fortement** typé : il ne convertit jamais une chaîne en nombre derrière ton dos.
`int("42")` le fait quand tu le demandes, et lève `ValueError` si la chaîne n'est pas un nombre.

## Le vrai et le faux

Sont faux : `False`, `None`, `0`, `0.0`, `""`, `[]`, `{}`, `set()`. Tout le reste est vrai.
**Piège** : en PHP, `"0"` est faux ; en Python, `"0"` est une chaîne non vide, donc vraie.

## Chaînes formatées

```python
f"{robot} : {charge:.1f} % ({distance:>6} m)"
```

Entre accolades, n'importe quelle expression, et après `:` un format (`.1f` une décimale, `>6` aligné à droite
sur six caractères, `,` séparateur des milliers).

## Les exceptions

```python
try:
    km = int(champ)
except ValueError:
    erreurs.append(f"kilométrage invalide : {champ!r}")
else:
    total += km
finally:
    fichier.close()
```

`raise ValueError("message")` lève ; `except (A, B) as e` attrape plusieurs types. On attrape **ce qu'on sait
traiter**, comme en PHP.

## Le point d'entrée

```python
if __name__ == "__main__":
    main()
```

Le bloc ne s'exécute que si le fichier est lancé directement, pas quand il est importé par un autre module (les
tests, par exemple).
