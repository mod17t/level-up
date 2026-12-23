- L'arbre des appels : `[4, 1, 3, 9, 2]` se coupe en `[4, 1]` et `[3, 9, 2]` ; `[3, 9, 2]` en `[3]` et `[9, 2]`.
- Un appel n'affiche qu'**après** ses deux appels : les fusions sortent dans l'ordre où les appels se
  **terminent**, de gauche à droite et du bas vers le haut (un parcours en ordre postfixe).
- Les listes d'un élément ne fusionnent rien : elles reviennent sans affichage.
- Le niveau 0 fusionne en dernier : il attend que toute la liste ait été triée en dessous de lui.
