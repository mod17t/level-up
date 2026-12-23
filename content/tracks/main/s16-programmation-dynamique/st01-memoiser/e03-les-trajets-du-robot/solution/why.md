Le résultat d'une position dépend du plan. Un cache partagé entre deux plans renverrait, pour la même position, le
résultat calculé sur l'ancien plan. Créé à l'intérieur de `trajets`, le cache ne vit que le temps d'un plan : il
accélère les appels répétés sans jamais mélanger deux quartiers.
