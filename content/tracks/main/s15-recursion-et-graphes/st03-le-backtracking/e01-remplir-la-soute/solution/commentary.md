- `j + 1` est ce qui fait des combinaisons et non des permutations.
- `pop` restaure l'état : sans lui, chaque branche hérite des choix de la précédente.
- Le tri rend l'élagage plus fort (`break` au lieu de `continue`).
- Le backtracking ne déduplique pas des valeurs égales : deux colis de 4 kg restent deux colis. Si l'on
  voulait des combinaisons de **valeurs** distinctes, il faudrait sauter les doublons à un même niveau.
