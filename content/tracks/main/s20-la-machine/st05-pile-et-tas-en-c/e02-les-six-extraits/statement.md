## Ticket SIL-1851 · Les six extraits

Six extraits de l'enregistreur attendent une relecture. Tous compilent. Certains semblent même marcher pendant des jours. Pour chacun,
trouve la faute de mémoire, ou assure-toi qu'il n'y en a pas.

Tu connais les fonctions utilisées : `total` (étape 4) additionne les cases d'un tableau, `dupliquer` (cours) rend une copie
d'un texte, à libérer par l'appelant. Suppose que `malloc` réussit, sauf si la question porte sur un échec.

Procède toujours de la même façon : dessine la pile et le tas, note qui possède chaque bloc, puis suis **chaque** chemin jusqu'à
son `return`.
