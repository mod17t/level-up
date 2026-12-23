**Les sommes cumulées** : notons `P(k)` le niveau après k minutes (`P(0) = 0`). La somme des minutes i à j vaut
`P(j) − P(i − 1)` ; elle est nulle exactement quand les deux niveaux cumulés sont égaux. Compter les périodes
équilibrées, c'est compter les paires d'indices où le niveau cumulé prend la même valeur.

**Un tableau associatif de compteurs** : en un seul passage, on garde combien de fois chaque niveau cumulé a déjà été
vu. Chaque nouveau niveau forme une période équilibrée avec chacune de ses apparitions précédentes. O(n) en tout.

**Les pièges** : oublier le niveau de départ `P(0) = 0` perd les périodes qui commencent à la première minute ;
essayer toutes les périodes coûte O(n²), soit 2 × 10¹⁰ pour 200 000 minutes ; deux pointeurs ne marchent pas, car
les variations peuvent être négatives.
