## Ce qui sert des saisons précédentes

La table de hachage (saison 8) répartit les clés avec une fonction de hachage ; l'étape 5 a rangé des
ensembles dans des bits ; et tu sais que `sorted` trie en O(n log n). Cette étape ajoute un ingrédient :
**le hasard**, utilisé volontairement.

## Deux usages du hasard

- **Las Vegas** : la réponse est toujours juste, seul le **temps** dépend des tirages. Le tri rapide et la
  sélection rapide avec un pivot tiré au hasard.
- **Monte-Carlo** : le temps est garanti, la **réponse** peut être fausse avec une probabilité bornée et
  connue. Le filtre de Bloom, le test de primalité de Miller-Rabin.

## Le pivot tiré au hasard

Le **tri rapide** choisit un élément, le **pivot**, range à sa gauche les éléments plus petits et à sa droite
les plus grands, puis trie chaque côté de la même façon. Si le pivot coupe à peu près en deux, il y a
log₂(n) niveaux de découpage de O(n) chacun : O(n log n). Mais s'il prend toujours le premier élément, une
liste déjà triée ne perd qu'un élément par découpage : O(n²). Or des listes déjà triées, on en reçoit tous
les jours.

Avec un pivot **tiré au hasard**, il n'y a plus d'entrée piège : pour **toute** liste, le temps moyen sur les
tirages est O(n log n), et un mauvais découpage à chaque niveau devient extrêmement improbable. La même idée
donne la **sélection rapide** (le k-ième plus petit élément) en O(n) en espérance : on ne descend que dans le
côté qui contient le rang cherché.

C'est aussi pour cela que Python tire au hasard une graine de `hash()` sur les chaînes à chaque lancement :
un attaquant ne peut pas préparer des milliers de clés qui tombent toutes dans la même case de dict.

## Le filtre de Bloom

Savoir si un colis a déjà été scanné, parmi des millions, sans garder tous les codes. Un tableau de `m` bits,
tous à 0, et `k` fonctions de hachage qui donnent chacune une position entre 0 et `m - 1` :

- **ajouter** un code : mettre à 1 ses `k` bits ;
- **peut-il être présent ?** : oui si ses `k` bits sont à 1.

Un code ajouté a forcément ses bits à 1 : **aucun faux négatif**. Mais les bits d'un code jamais vu peuvent
avoir tous été mis à 1 par d'autres : **faux positif**. Après `n` ajouts, la probabilité qu'un bit donné soit
encore à 0 vaut environ `e^(-kn/m)`, d'où un taux de faux positifs d'environ :

```
(1 - e^(-k × n / m)) ^ k
```

Avec 10 bits par code et `k = 7`, moins de 1 % de faux positifs, pour quelques octets par code au lieu du code
entier. On place le filtre **devant** une recherche coûteuse : seuls les « peut-être » vont jusqu'à la base.
On ne peut pas retirer un code (on effacerait des bits partagés).

Les positions doivent être **stables** d'un lancement à l'autre : `hashlib` (par exemple `blake2b`) plutôt que
`hash()`.

## L'échantillon de réservoir

Tirer `k` colis à contrôler, uniformément, dans un flux dont on ne connaît pas la longueur et qu'on ne peut
lire qu'une fois. On garde les `k` premiers ; puis le `i`-ième (en comptant à partir de 1) entre dans le
réservoir avec la probabilité `k / i`, à la place d'un élément tiré au hasard.

Une récurrence montre qu'après `i` éléments, chacun est dans le réservoir avec la probabilité `k / i` : la
même pour tous, quel que soit son rang.

## Mélanger sans biais

**Fisher-Yates** : pour `i` de `n - 1` à 1, échanger `t[i]` avec `t[j]`, où `j` est tiré dans `[0, i]`.
Chaque ordre sort avec la probabilité `1 / n!`.

La variante qui tire `j` dans **tout** le tableau à chaque fois semble équivalente, mais elle produit `n^n`
suites de tirages pour `n!` ordres. Comme `n!` ne divise pas `n^n` (dès `n = 3` : 27 tirages pour 6 ordres),
certains ordres sortent plus souvent que d'autres.

## Tester du code aléatoire

1. **Passer le générateur en paramètre** : `rng = random.Random(1560)`. Le test donne le même résultat à
   chaque lancement, et un échec se rejoue.
2. **Tester des propriétés** plutôt qu'une sortie exacte : la taille, les éléments viennent bien de l'entrée,
   rien n'est perdu ni dupliqué, aucun faux négatif.
3. **Tester la distribution** avec une tolérance : répéter des milliers de fois, compter, et accepter un écart
   de plusieurs écarts-types autour de la valeur attendue. Pour `N` essais de probabilité `p`, l'écart-type du
   compte vaut `√(N × p × (1 - p))` : avec `N = 60 000` et `p = 1/6`, le compte attendu est 10 000, et un
   écart de ±500 (plus de cinq écarts-types) n'arrive pratiquement jamais par malchance, alors qu'un biais
   de plus de 5 % le dépasse. Un biais de 3 % (300 de trop) passerait inaperçu : pour le voir, il faut plus
   d'essais, car l'écart-type grandit comme `√N` alors que le biais grandit comme `N`.
