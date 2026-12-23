La transformation (construire le graphe complémentaire) coûte O(n²), un temps polynomial ; la réponse de
`plus_grande_equipe` est renvoyée telle quelle. Le temps total est donc celui de `plus_grande_equipe` plus un
polynôme. Si quelqu'un trouvait un algorithme polynomial pour l'ensemble indépendant, ta fonction deviendrait
polynomiale pour la clique ; et la même transformation marche dans l'autre sens (le complémentaire du
complémentaire est le graphe de départ). Les deux problèmes sont donc aussi difficiles l'un que l'autre : c'est
exactement ce qu'établit une réduction dans les deux sens.
