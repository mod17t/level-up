## Ce qui sert des étapes précédentes

Tu sais définir un état, écrire une récurrence et remplir une table dans le bon ordre (étapes 1 et 2). Les
sous-séquences et la distance d'édition avaient deux indices, un par chaîne. Cette étape garde la méthode, mais
change la **forme** des sous-problèmes : un morceau contigu d'une liste, puis un sous-arbre. Le parcours en
largeur et les arbres de la saison 15 servent à ordonner les calculs.

## Écrire la récurrence avant le code

Pour un problème difficile, on écrit d'abord, en français, quatre choses :

1. **l'état** : que représente une case, en une phrase précise ;
2. **la récurrence** : comment une case se calcule à partir de cases plus petites, et pourquoi on n'oublie
   aucun cas ;
3. **l'ordre de remplissage** : dans quel ordre les cases nécessaires sont prêtes ;
4. **le coût** : nombre de cases × travail par case.

Puis on code, et on compare à une recherche exhaustive sur des milliers de petits cas tirés au hasard. Si les
deux diffèrent, le plus petit cas qui le montre désigne presque toujours un cas oublié dans la récurrence.

## La programmation dynamique sur intervalles

Des lots de colis sont posés en ligne, avec leurs poids. On fusionne deux lots **voisins** en un seul ; une
fusion coûte la somme des deux poids. On veut tout fusionner en un lot au moindre coût total.

- **État** : `cout[i][j]`, le coût minimal pour fusionner en un seul lot les lots de `i` à `j` inclus.
- **Récurrence** : regarde la **dernière** fusion de ce morceau. Elle réunit un lot fait de `i..k` et un lot fait
  de `k + 1..j`, pour un certain `k`. Avant elle, les deux côtés ont été fusionnés séparément, sans se gêner :
  `cout[i][j] = min sur k de cout[i][k] + cout[k + 1][j]`, plus le poids total de `i..j`, que paie la dernière
  fusion. Un lot seul ne coûte rien : `cout[i][i] = 0`.
- **Ordre** : chaque case utilise des morceaux plus courts. On remplit donc par **longueur croissante** :
  tous les morceaux de longueur 2, puis 3, et ainsi de suite.
- **Coût** : environ n²/2 cases, et jusqu'à n coupes par case : O(n³).

Le cœur de la méthode est le choix de la décision qu'on regarde. Avec la première fusion, les deux morceaux
restants ne seraient pas indépendants ; avec la dernière, ils le sont. Dans un problème sur intervalles, on
cherche la décision qui **sépare le morceau en deux parties qui ne s'influencent plus**.

## La programmation dynamique sur un arbre

Le réseau de la nouvelle ville est un **arbre** : des carrefours reliés sans aucun cycle, chacun relié au
carrefour racine par un seul chemin. On veut choisir des robots de garde, un par carrefour au plus, pour un
gain total maximal, sans jamais choisir deux carrefours voisins.

- **État** : pour chaque carrefour `v`, deux nombres sur le sous-arbre de `v` (v et tout ce qui est sous lui) :
  `avec[v]`, le meilleur gain si `v` est choisi, et `sans[v]`, s'il ne l'est pas.
- **Récurrence** : si `v` est choisi, ses enfants ne le sont pas : `avec[v] = gain[v] + Σ sans[e]`. Sinon,
  chaque enfant fait ce qui l'arrange : `sans[v] = Σ max(avec[e], sans[e])`. Les sous-arbres des enfants ne se
  touchent pas : ils se décident indépendamment, une fois fixé le sort de `v`.
- **Ordre** : chaque nœud après ses enfants. Un parcours en largeur depuis la racine range chaque nœud avant ses
  enfants ; il suffit de traiter cette liste **à l'envers**. Pas de récursion, donc pas de limite de profondeur
  sur un arbre de cent mille nœuds en enfilade.
- **Coût** : chaque nœud est traité une fois, et chaque lien une fois : O(n).

La réponse est `max(avec[racine], sans[racine])`. Le schéma se généralise : quand le choix d'un nœud dépend
d'informations que les deux états ne disent pas, on **ajoute un état** qui les dit.
