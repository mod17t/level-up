## Exemple commenté : vérifier, puis réduire

Certains robots ne peuvent pas travailler ensemble (ils partagent un quai, une batterie…). Les robots sont les
sommets `0` à `n - 1` d'un graphe ; chaque conflit est une arête `(u, v)`. Une **équipe** est un ensemble de robots
sans aucun conflit entre eux : un ensemble indépendant.

```python
def verifier_equipe(n, conflits, equipe, k):
    """Certificat : la liste des robots de l'équipe. O(n + m)."""
    if len(set(equipe)) != len(equipe) or len(equipe) < k:
        return False
    if any(not 0 <= r < n for r in equipe):
        return False
    dedans = set(equipe)
    return all(not (u in dedans and v in dedans) for u, v in conflits)


def plus_grande_equipe(n, conflits, couverture_minimale):
    """Réduction : le complément d'une plus petite couverture est une plus grande équipe."""
    couverture = set(couverture_minimale(n, conflits))
    return [r for r in range(n) if r not in couverture]


conflits = [(0, 1), (1, 2), (2, 3), (3, 0), (0, 2)]
print(verifier_equipe(4, conflits, [1, 3], 2))      # True
print(verifier_equipe(4, conflits, [0, 1], 2))      # False : 0 et 1 sont en conflit
```

- **Vérifier** prend un passage sur les robots et un sur les conflits : O(n + m). Le problème « existe-t-il une
  équipe d'au moins k robots ? » est donc dans NP, le certificat étant l'équipe elle-même.
- **Trouver** la plus grande équipe, personne ne sait le faire en temps polynomial : le problème est NP-complet.
- `plus_grande_equipe` ne résout rien elle-même : elle **transforme** la question en une question de couverture,
  puis transforme la réponse. Une couverture contient au moins un bout de chaque conflit ; son complément ne
  contient donc jamais les deux bouts d'un même conflit.
- Si `couverture_minimale` était rapide, `plus_grande_equipe` le serait aussi : les deux problèmes sont aussi
  difficiles l'un que l'autre.
