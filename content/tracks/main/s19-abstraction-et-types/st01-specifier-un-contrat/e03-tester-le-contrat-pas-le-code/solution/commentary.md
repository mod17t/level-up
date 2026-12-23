- `verifierPlusSobres` traduit le contrat phrase par phrase : `n` puces, toutes différentes, toutes issues de la liste,
  et aucune puce laissée de côté plus sobre qu'une puce renvoyée. Aucune ligne ne parle de l'ordre ni des égalités.
- Elle est appelée pour chaque `n` de 0 à 5 : zéro puce et toutes les puces sont les deux bornes permises. `n` = 6 et
  `n` = -1 sont juste au-delà, et ce sont les deux moitiés de la condition d'exception.
- La taille ne suffit pas : une version qui renvoie `n` fois la même puce a la bonne taille, et passe même la
  comparaison des consommations. C'est l'ensemble des puces renvoyées qui la trahit.
- Le lot contient deux puces à consommation égale, et la puce la plus rapide n'est pas la plus sobre : sans cela,
  confondre fréquence et consommation ne se verrait pas.
- Pour `position`, une puce mesurée trois fois : on vérifie que l'indice désigne bien **une** puce de cet identifiant. Le
  test de l'indice exact n'est juste que si la puce est présente une seule fois.
- `W12-34` commence comme `W12-3` : c'est le cas qui sépare « égal » de « commence par ».
- La liste reçue est comparée à une copie faite avant l'appel. Une liste `List.of(…)` suffirait aussi : la modifier
  lèverait une exception.
