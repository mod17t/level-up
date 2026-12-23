- La réponse est toujours un élément de rang `k` : seuls les tirages, donc le temps, varient. C'est un
  algorithme Las Vegas.
- Le groupe des égaux garantit que chaque tour retire au moins le pivot ; sans lui, des valeurs toutes égales
  feraient tourner la boucle sans fin.
- Un pivot au hasard laisse en moyenne au plus trois quarts des candidats : la somme des parcours est une
  suite géométrique, O(n) en espérance. Le pire cas O(n²) existe, mais demande une suite de tirages
  extrêmement improbable, et aucune entrée ne le provoque à coup sûr.
- `rng` en paramètre : `random.Random(graine)` dans les tests, un générateur quelconque en production.
