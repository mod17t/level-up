Un `HashSet` ne compare pas l'élément cherché à tous ses éléments : il calcule son `hashCode`, va directement
dans la case correspondante, et appelle `equals` seulement sur les éléments de cette case. Sans `hashCode`
redéfini, chaque objet garde celui d'`Object`, qui dépend de l'objet lui-même : deux coordonnées égales ont
presque toujours des codes différents, sont rangées dans des cases différentes, et `equals` n'est jamais
appelé. D'où le contrat : deux objets égaux ont le même `hashCode`. L'inverse n'est pas exigé (deux objets
différents peuvent partager un code), mais trop de collisions ralentiraient la recherche.
