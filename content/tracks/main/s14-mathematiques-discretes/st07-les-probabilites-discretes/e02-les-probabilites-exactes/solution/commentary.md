- **Conditionnelle** : sachant B, l'univers se réduit aux issues de B, qui restent équiprobables entre elles ;
  P(A | B) est alors la proportion d'issues de A parmi elles. C'est exactement P(A ∩ B) / P(B).
- Un événement impossible ne peut pas servir de condition : on renvoie `None` plutôt que de diviser par zéro.
- **Indépendance** : on compare P(A ∩ B) à P(A) × P(B) avec des `Fraction`, sans tolérance. Avec des flottants,
  `0.1 * 3 == 0.3` est faux, et le test serait peu fiable. Elle reste bien définie même si P(B) = 0.
- **Espérance** : la moyenne de X sur les issues. `Fraction(X(issue))` accepte des entiers et des `Fraction`.
- **Loi** : un `Counter` des valeurs prises, divisé par le nombre d'issues.
