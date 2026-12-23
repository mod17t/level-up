## Exemple commenté : Bayes, exactement

```python
from fractions import Fraction


def bayes(p_alerte_si_panne, p_alerte_si_sain, p_panne):
    """P(panne | alerte)."""
    p_alerte = p_alerte_si_panne * p_panne + p_alerte_si_sain * (1 - p_panne)
    return p_alerte_si_panne * p_panne / p_alerte


resultat = bayes(Fraction(99, 100), Fraction(2, 100), Fraction(1, 500))
print(resultat, float(resultat))       # 99/1097 0.0902...
```

- **Le dénominateur** P(alerte) additionne les deux façons d'avoir une alerte : un robot en panne détecté, ou un
  robot sain en fausse alerte. C'est la règle de la somme sur deux cas exclusifs.
- Les fausses alertes viennent de 998 robots sains sur 1 000, contre 2 en panne : même à 2 %, elles sont dix
  fois plus nombreuses que les vraies.
- `Fraction` garde le résultat exact ; `float` sert seulement à l'afficher.

**Linéarité.** Pour compter les paires de colis de même identifiant, on n'étudie pas la loi du nombre de
collisions : on écrit ce nombre comme une somme d'indicatrices, une par paire, chacune d'espérance 1/q. La somme
des espérances donne la réponse, que les indicatrices soient dépendantes ou non.

**Temps d'attente.** Pour voir q valeurs équiprobables, il faut en moyenne q / q tirages pour la première, puis
q / (q − 1) pour une nouvelle, … puis q / 1 pour la dernière.
