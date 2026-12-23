## Plonger d'abord

Le parcours en profondeur suit un chemin aussi loin que possible, puis revient au dernier carrefour qui a
encore des voisins inexplorés. Pour savoir **ce qui est atteignable**, une version courte suffit : celle du
parcours en largeur, avec une **pile** à la place de la file.

```python
def atteignables(graphe, depart):
    vus = {depart}
    pile = [depart]
    while pile:
        sommet = pile.pop()
        for voisin in graphe[sommet]:
            if voisin not in vus:
                vus.add(voisin)
                pile.append(voisin)
    return vus
```

Attention : cette version visite **les mêmes carrefours** qu'un parcours en profondeur, mais **pas dans le
même ordre**. Elle marque un voisin dès qu'elle l'empile, si bien qu'elle ne suit pas toujours un chemin
jusqu'au bout. Dans un triangle a, b, c, depuis a, elle empile b et c, dépile c, et ne passera jamais de c à b,
déjà marqué : un vrai parcours en profondeur serait allé de a à b, puis de b à c. Pour l'atteignabilité et les
secteurs, cela ne change rien. Quand l'**ordre** compte (les boucles, les dépendances), on empile des paires
`(sommet, itérateur)`, comme plus bas.

La version récursive est plus courte, mais sa profondeur suit la longueur des chemins : sur un réseau de
milliers de carrefours en enfilade, elle dépasse la limite de Python. La pile explicite n'a pas cette limite.

## Composantes connexes

Un **secteur** (une composante connexe) est un ensemble de carrefours reliés entre eux et à rien d'autre. Pour
les trouver tous, on lance un parcours depuis chaque carrefour **pas encore vu** :

```python
vus, secteurs = set(), []
for depart in graphe:
    if depart not in vus:
        secteur = atteignables(graphe, depart)
        vus |= secteur
        secteurs.append(secteur)
```

Chaque carrefour est visité une seule fois en tout : O(S + A).

## Les cycles dans un graphe orienté

Avec des rues à sens unique, l'arc `a → b` ne permet pas de revenir de `b` à `a`. Une **boucle** est un chemin
qui revient à son point de départ. Pour la détecter, chaque sommet a trois états :

- **pas vu** ;
- **en cours** : on l'a atteint et on explore encore ce qui part de lui ; il est sur le chemin actuel ;
- **terminé** : tout ce qui part de lui est exploré.

Un arc vers un sommet **en cours** revient sur le chemin actuel : c'est une boucle. Un arc vers un sommet
**terminé** rejoint une branche déjà explorée, sans boucle (deux rues qui convergent vers la même place).

Pour la version avec pile explicite, il faut savoir **quand** un sommet est terminé, c'est-à-dire quand tous ses
voisins ont été explorés. Une façon simple : empiler des paires `(sommet, itérateur sur ses voisins)`, et
dépiler un sommet quand son itérateur est épuisé.

```python
pile = [(depart, iter(graphe[depart]))]
while pile:
    sommet, voisins = pile[-1]
    suivant = next(voisins, None)
    if suivant is None:
        pile.pop()               # sommet terminé
    elif …:                      # selon l'état de suivant
        pile.append((suivant, iter(graphe[suivant])))
```

Le contenu de la pile est alors exactement le chemin en cours : c'est aussi ce qui permet de **retrouver** la
boucle, une fois détectée.

## Largeur ou profondeur ?

| Question | Parcours |
|---|---|
| Le plus court chemin en nombre d'étapes | largeur |
| Ce qui est atteignable, les secteurs | l'un ou l'autre |
| Une boucle dans un graphe orienté | profondeur |
| Un ordre de dépendances | Kahn (étape 6), ou profondeur (ordre de fin inversé) |

Pour l'ordre de dépendances, la profondeur marche aussi : si un sommet est **terminé** seulement après tous ceux
vers lesquels il pointe, l'ordre de fin, **inversé**, place chaque sommet avant tout ce qui dépend de lui
(avec des arcs « a → b » qui signifient « a avant b »). L'étape 6 présente l'autre méthode, celle de Kahn, plus
simple à expliquer et à faire tourner à la main.
