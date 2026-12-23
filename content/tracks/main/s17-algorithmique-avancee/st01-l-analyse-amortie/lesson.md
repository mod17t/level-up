## Ce qui sert de la saison 16

Tu sais compter le coût d'une programmation dynamique : nombre d'états × travail par état. Tu sais aussi
qu'une pile et une file (saison 8) ajoutent et retirent en O(1). Cette saison passe à l'échelle du centre
de tri : des centaines de milliers d'opérations par nuit. Le premier outil n'est pas une structure, c'est
une façon de compter.

## Le retrait qui déplace des milliers de colis

Une file faite de deux listes Python : on ajoute à la fin de `entree`, on retire à la fin de `sortie`. Quand
`sortie` est vide, on y verse tout `entree`, à l'envers :

```python
class File:
    def __init__(self):
        self.entree, self.sortie = [], []

    def enfiler(self, x):
        self.entree.append(x)

    def defiler(self):
        if not self.sortie:
            while self.entree:
                self.sortie.append(self.entree.pop())
        return self.sortie.pop()
```

Un `defiler` peut déplacer des milliers d'éléments : O(n) dans le pire cas. Multiplié par `n` opérations,
on conclurait O(n²). C'est faux, et l'analyse amortie montre pourquoi.

## Compter le total, pas le pire

Suis un colis : il entre dans `entree` (une opération), passe **une seule fois** dans `sortie` (une
opération), en sort (une opération). Il ne revient jamais dans `entree`. Pour `n` colis, il y a donc au plus
`3n` opérations élémentaires sur **toute** la nuit, quel que soit l'ordre des appels.

On dit que `defiler` est **O(1) amorti** : sur n'importe quelle suite de `m` opérations, le total est O(m),
même si une opération isolée coûte O(n).

C'est une garantie, pas une moyenne :

- **pire cas d'une opération** : ce qu'un seul appel peut coûter (O(n) ici) ;
- **coût moyen** : suppose une distribution des entrées (une table de hachage est O(1) en moyenne, et un
  adversaire peut la ralentir) ;
- **coût amorti** : le total d'une suite, divisé par sa longueur, **pour toute suite**. Aucun hasard.

## Trois façons de le prouver

1. **L'agrégat** : borner directement le total, comme on vient de le faire en suivant chaque colis.
2. **Le comptable** : faire payer 3 à chaque `enfiler` (1 pour l'ajout, 2 mis de côté sur le colis). Le
   transfert et le retrait de ce colis sont payés d'avance ; le crédit ne devient jamais négatif.
3. **Le potentiel** : Φ = 2 × (taille de `entree`). Coût amorti = coût réel + variation de Φ. Un transfert
   de `k` colis coûte `k` mais fait baisser Φ de `2k` : il est gratuit en amorti.

Les trois disent la même chose ; l'agrégat suffit le plus souvent.

## Le tableau qui double

`list.append` repose sur la même idée. Quand le bloc mémoire est plein, Python en réserve un plus grand et
recopie tout. Si la capacité **double**, les recopies coûtent 1 + 2 + 4 + … + n/2 < n au total : O(1)
amorti par ajout. Si elle grandit d'un nombre **fixe** de cases, les recopies coûtent k + 2k + 3k + … ,
environ n²/(2k) : l'amorti exige une croissance proportionnelle à la taille.

## La boucle imbriquée qui reste linéaire

Pour chaque relevé de batterie, à quel relevé suivant le niveau monte-t-il enfin ?

```python
def prochaine_hausse(releves):
    reponse = [-1] * len(releves)
    pile = []   # indices en attente d'une hausse, niveaux décroissants de bas en haut
    for i, r in enumerate(releves):
        while pile and releves[pile[-1]] < r:
            reponse[pile.pop()] = i
        pile.append(i)
    return reponse
```

Un seul `for` peut déclencher un `while` très long. Mais chaque indice est empilé une fois et dépilé au plus
une fois : **au total**, le `while` fait au plus `n` tours. O(n), et non O(n²). Cette **pile monotone**
revient souvent : prochain plus grand, plus petit précédent, plus grand rectangle sous un histogramme.

## À retenir

Quand une opération est parfois chère, suis chaque élément : combien de fois peut-il être touché au cours de
toute la suite ? Si la réponse est une constante, le total est linéaire.
