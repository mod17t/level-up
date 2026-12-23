## Ce qui sert des étapes précédentes

La tournée de nuit de l'étape 5 passait de n! ordres à 2ⁿ × n² états grâce aux masques : un progrès énorme,
mais toujours exponentiel. Pour 60 arrêts, 2⁶⁰ × 3 600 opérations dépassent de loin la durée d'une nuit.
Personne ne connaît d'algorithme polynomial pour ce problème, et très probablement il n'en existe pas. Cette
étape apprend à **reconnaître** ces problèmes, pour ne pas chercher en vain, puis à les **traiter** quand même.

## Vérifier est plus facile que trouver

On raisonne sur des **problèmes de décision**, dont la réponse est oui ou non : « existe-t-il une tournée de
longueur au plus 120 km ? ».

- **P** regroupe les problèmes qu'un algorithme résout en temps **polynomial** : O(n), O(n log n), O(n³)…
- **NP** regroupe les problèmes dont une réponse « oui » se **vérifie** en temps polynomial, à l'aide d'un
  **certificat** fourni avec la réponse.

```python
def verifier_tournee(distances, tournee, budget):
    """Certificat : l'ordre des arrêts. Vérification en O(n)."""
    n = len(distances)
    if sorted(tournee) != list(range(n)):          # chaque arrêt une et une seule fois
        return False
    total = sum(distances[tournee[i]][tournee[(i + 1) % n]] for i in range(n))
    return total <= budget
```

Trouver la tournée semble exiger d'en essayer un nombre exponentiel ; la vérifier prend une boucle. Tout problème
de P est dans NP (on vérifie en résolvant). La question **P = NP** (tout ce qui se vérifie vite se résout-il
vite ?) est ouverte ; presque tout le monde pense que non. Attention : NP ne veut pas dire « non polynomial »,
mais « polynomial non déterministe ».

## Réduire un problème à un autre

Une **réduction** de A vers B est une transformation, en temps polynomial, de toute instance de A en une instance
de B **qui a la même réponse**. Si on sait résoudre B vite, on sait donc résoudre A vite : B est **au moins aussi
difficile** que A.

Exemple sur un graphe de n sommets :

- un **ensemble indépendant** S ne contient aucune paire de sommets reliés par une arête ;
- une **couverture** C contient au moins une extrémité de chaque arête.

S est indépendant **si et seulement si** les sommets hors de S forment une couverture : une arête qui n'a aucune
extrémité hors de S a ses deux extrémités dans S, et inversement. D'où :

```text
il existe un indépendant de taille ≥ k   ⟺   il existe une couverture de taille ≤ n − k
```

Un programme qui trouve la plus petite couverture donne, en prenant le complément, le plus grand indépendant.

Le piège est le **sens**. Réduire ton problème **vers** un problème difficile ne prouve rien : un problème facile
se réduit aussi à un problème difficile. Pour montrer que ton problème est difficile, on réduit un problème
**connu difficile vers le tien**.

## NP-difficile et NP-complet

- Un problème est **NP-difficile** si tout problème de NP se réduit à lui.
- Il est **NP-complet** s'il est NP-difficile **et** dans NP.

Le théorème de Cook-Levin (admis ici, prouvé en saison 24) montre que SAT, satisfaire une formule booléenne, est
NP-complet. Des chaînes de réductions en déduisent des centaines d'autres. Les voisins faciles sont trompeurs :

| Difficile (NP-complet) | Proche mais facile (P) |
|---|---|
| 3-SAT | 2-SAT |
| Colorier en 3 couleurs | Colorier en 2 couleurs (parcours en largeur) |
| Plus long chemin simple | Plus court chemin (Dijkstra) |
| Cycle hamiltonien (chaque sommet une fois) | Cycle eulérien (chaque arête une fois) |
| Voyageur de commerce | Arbre couvrant minimal |
| Couverture par sommets (graphe quelconque) | Couverture par sommets dans un arbre ou un graphe biparti |

Le sac à dos (dans sa version de décision : « existe-t-il un choix d'objets de valeur au moins V qui tient
dans la capacité W ? ») est NP-complet, pourtant la table de la saison 16 le résout en O(n × W). Pas de contradiction : W
s'écrit avec log₂ W chiffres binaires, et ajouter dix chiffres à W multiplie le travail par environ mille. Un
temps polynomial en la **valeur** des nombres, et non en leur **taille**, s'appelle **pseudo-polynomial**.

## Traiter un problème difficile quand même

Reconnaître un problème NP-difficile ne clôt pas le ticket. Quatre réponses, dans l'ordre où les essayer :

1. **La taille est petite** : un algorithme exact exponentiel, mais le moins exponentiel possible. Élaguer les
   branches sans issue, indexer par des masques plutôt qu'énumérer les ordres, ou **borner la recherche par la
   taille de la réponse**. Pour une couverture d'au plus k sommets : une arête non couverte (u, v) oblige à
   prendre u **ou** v ; on essaie les deux, avec k − 1. L'arbre de recherche a au plus 2ᵏ feuilles, quel que soit
   le nombre de sommets.
2. **L'entrée a une structure** : un arbre, un graphe biparti, de petits poids.
3. **Une approximation garantie** : une réponse prouvée à un facteur près de l'optimum.
4. **Une heuristique** sans garantie, mesurée contre l'exact sur de petites tailles.

## Une approximation à facteur 2

Pour la couverture : tant qu'une arête n'est pas couverte, prendre **ses deux extrémités**.

Preuve de la garantie : les arêtes qui ont déclenché un ajout n'ont aucune extrémité commune (sinon la seconde
aurait déjà été couverte). Toute couverture, y compris la meilleure, doit contenir au moins une extrémité de
chacune : l'optimum vaut au moins leur nombre m. On prend 2m sommets, donc au plus deux fois l'optimum.

L'idée naturelle « prendre d'abord le sommet qui couvre le plus d'arêtes » n'a pas de telle garantie : il existe
des graphes où son écart à l'optimum grandit avec la taille du graphe. Une garantie se **prouve** ; une intuition
se mesure.

## En entretien

Quand un problème ressemble à un classique NP-complet (sous-ensembles, ordres, coloration, couverture), dis-le, puis
demande les contraintes : n ≤ 20 suggère des masques, des poids bornés une table pseudo-polynomiale, une réponse
petite une recherche bornée, de très grandes entrées une approximation. C'est ce que l'interlocuteur attend.
