- **Avec répétition** : k étoiles et n − 1 barres, C(n + k − 1, k). Le cas n = 0 se traite à part : sans aucun
  type, seul le choix vide est possible.
- **Dérangements** : les « défauts » sont « le colis i est revenu dans son casier ». Forcer i défauts choisis fixe
  ces i colis et laisse (n − i)! mélanges des autres ; il y a C(n, i) façons de les choisir. L'inclusion-exclusion
  donne `Σ (−1)ⁱ C(n, i) (n − i)!`.
- **Surjections** : les défauts sont « le casier j reste vide ». Forcer i casiers vides laisse (n − i)ᵏ façons
  d'envoyer les colis ailleurs. D'où `Σ (−1)ⁱ C(n, i) (n − i)ᵏ`, qui vaut 0 dès que k < n.
- Les conventions tombent d'elles-mêmes : `0⁰ = 1` en Python, et la somme vide n'apparaît pas.
- Les dérangements vérifient aussi `D(n) = (n − 1)(D(n − 1) + D(n − 2))`, et `D(n) / n!` tend vers 1/e : un mélange
  au hasard n'a aucun point fixe environ 37 fois sur 100.
