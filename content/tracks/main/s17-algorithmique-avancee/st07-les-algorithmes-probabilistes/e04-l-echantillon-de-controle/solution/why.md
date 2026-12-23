Par récurrence : supposons qu'après `i` éléments, chacun soit dans l'échantillon avec la probabilité
`k / i`. Le `(i + 1)`-ième entre avec la probabilité `k / (i + 1)`. Un élément déjà présent n'est chassé que
si le nouveau entre et tombe sur sa case : probabilité `k / (i + 1) × 1 / k = 1 / (i + 1)`. Il reste donc avec
la probabilité `k / i × (1 - 1 / (i + 1)) = k / i × i / (i + 1) = k / (i + 1)`, comme le nouveau.

À la fin du flux de `n` éléments, le premier comme le dernier sont dans l'échantillon avec la probabilité
`k / n` : le rang d'arrivée ne change rien, alors qu'on ne connaissait pas `n` à l'avance.
