La documentation de `max` ne dit pas quelle puce il garde en cas d'égalité : le résultat pourrait changer d'une
version de Java à l'autre. Avec `reduce`, c'est toi qui écris la règle : la puce actuelle reste tant qu'une autre
n'est pas strictement meilleure. L'égalité se règle toujours de la même façon, en faveur de la première du lot.
