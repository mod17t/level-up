- **Contrats.** La moins gourmande des plus rapides est une plus rapide : le nouveau contrat promet plus, sans rien exiger
  de plus. Exiger une liste triée casserait des appelants. Une puce « au-dessus de la moyenne » n'est pas forcément une des
  plus rapides : accepter la liste vide ne rattrape pas cette promesse perdue.
- **Invariant.** Une récurrence sans base ne prouve rien : si la liste de départ n'est pas triée, « elle le reste si elle
  l'était » ne dit rien.
- **Abstraction.** Les deux états représentent {1, 2, 3, 4, 5, 6}. `equals` compare ce que les objets veulent dire.
- **Immuabilité.** La map appartient encore à l'appelant : il faut la copier **à l'entrée**. Copier à la sortie n'empêche pas
  l'appelant de modifier celle qu'il a gardée, et `final` ne porte que sur la référence.
- **Ordre supérieur.** `f.andThen(g)` applique f d'abord, `f.compose(g)` applique g d'abord. Avec « ajouter 1 » et
  « doubler », 3 donne 8 ou 7. Les deux autres réécritures sont des lois : composition des map, associativité de la somme.
- **Types algébriques.** Sans `default`, un cas ajouté rend le `switch` incomplet, et le compilateur montre chaque endroit.
- **Propriétés.** Ne rien faire garde le sens. Il faut une seconde propriété, par exemple « le résultat ne contient plus de
  constante sous un autre nœud ». Une propriété seule laisse souvent passer une réponse paresseuse.
- **Persistance.** Le chemin de la racine à la clé compte une vingtaine de nœuds ; tout le reste est partagé.
