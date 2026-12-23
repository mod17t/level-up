## Ticket VOL-1252 · Les vitesses du trajet

Les trames d'un robot sont des tuples `(t, x, y)` : l'instant en secondes et la position en mètres. Elles
arrivent dans un itérable quelconque (une liste, ou un flux sans fin). Dans `trajet.py`, complète :

- `vitesses(trames)` : un **générateur** qui donne, pour chaque paire de trames consécutives `a`, `b`, le tuple
  `(t de b, vitesse)` où la vitesse est la distance entre les deux positions divisée par le temps écoulé, en
  m/s, arrondie au centième. Une paire dont le temps écoulé est nul ou négatif (trame en double ou dans le
  désordre) est ignorée ;
- `exces(trames, limite)` : un générateur des `(t, vitesse)` dont la vitesse dépasse strictement `limite` ;
- `distance_totale(trames)` : la somme des distances entre trames consécutives (toutes les paires, même
  celles ignorées par `vitesses`), arrondie au dixième.

Les trois fonctions ne parcourent leur entrée **qu'une fois**, et les deux générateurs fonctionnent sur un flux
sans fin.
