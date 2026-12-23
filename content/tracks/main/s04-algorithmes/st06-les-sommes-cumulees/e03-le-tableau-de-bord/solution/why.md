Il y a `n - length + 1` fenêtres possibles, donc au plus `n`. Grâce aux sommes cumulées, le total d'une fenêtre se
lit en une soustraction, sans parcourir ses `length` minutes. Le coût est donc proportionnel au **nombre** de
fenêtres, pas à leur **longueur** : O(n) pour une fenêtre de 10 minutes comme pour une fenêtre de 50 000, après
la construction en O(n). Sans précalcul, chaque fenêtre coûterait `length` additions : O(n × length), jusqu'à des
milliards d'opérations.
