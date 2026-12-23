Quand on arrive à un nœud, ses parties sont déjà simplifiées : plus rien ne s'y réécrit. La réécriture du nœud renvoie
soit une constante, soit une de ces parties, soit un nœud neuf auquel aucune ligne du tableau ne s'applique. Dans les
trois cas, le résultat est lui-même entièrement simplifié : un second passage ne trouverait rien. C'est une preuve par
récurrence structurelle. En partant du haut, au contraire, une constante apparue plus bas arriverait après le passage sur
le nœud qu'elle aurait pu simplifier.
