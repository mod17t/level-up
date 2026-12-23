## Le pont avec ce que tu connais

Trois idées déjà vues se rejoignent ici. À la saison 6, un objet garantit ses **invariants**. À la saison 4, un
invariant de boucle est vrai avant le premier tour, et chaque tour le garde vrai. À la saison 14, la **récurrence** : une
base, une hérédité. Tu vas démontrer qu'une classe est juste, avec le même raisonnement en deux temps.

## Ce qu'un objet stocke, ce qu'il représente

```java
public final class Duree {
    private final int heures;
    private final int minutes;
    // constructeur : refuse les nombres négatifs

    /** La fonction d'abstraction : la durée représentée, en minutes. */
    private int total() {
        return 60 * heures + minutes;
    }
}
```

`new Duree(1, 90)` stocke 1 et 90, `new Duree(2, 30)` stocke 2 et 30. Les champs diffèrent, mais les deux objets
**représentent** la même durée : 60 × 1 + 90 = 150 et 60 × 2 + 30 = 150 minutes.

La **fonction d'abstraction** est la règle qui, d'un état interne, donne la valeur représentée. C'est une fonction au
sens de la saison 14 : à chaque état permis, une seule valeur ; mais deux états peuvent donner la même. On l'écrit en une
phrase dans le commentaire de la classe : « représente une durée de 60 × heures + minutes ».

`equals`, `hashCode` et `toString` parlent de la **valeur**, pas des champs. Le record `Duree(int heures, int minutes)`
se tromperait : il compare les champs, et dirait que 1 h 90 et 2 h 30 sont différentes. Deux remèdes :

- comparer les valeurs : `total() == autre.total()`, et `hashCode` calculé sur `total()` ;
- n'autoriser qu'**une seule écriture** par valeur : le constructeur range 1 h 90 en 2 h 30, et les minutes restent
  toujours entre 0 et 59. Comparer les champs redevient alors juste.

## L'invariant de représentation

Le second remède est une règle sur l'état interne : `0 <= minutes < 60`. C'est un **invariant de représentation** : il dit
quels états internes sont **permis**. Il n'intéresse que l'auteur de la classe ; l'appelant, lui, lit le contrat.

Le planning du banc garde ses créneaux dans une liste. Un créneau va de `debut` compris à `fin` exclue, en minutes depuis
minuit : `[480, 540)` va de 8 h à 9 h. L'invariant du planning :

> Pour deux créneaux voisins dans la liste, le premier finit au plus tard quand le suivant commence : `fin <= debut suivant`.

Vérifier les **voisins** suffit. Dans `[480, 540)`, `[540, 600)`, `[630, 660)`, le premier finit à 540, le deuxième commence
à 540 au plus tôt et finit donc après ; le troisième commence encore plus tard. De voisin en voisin, tous sont dans l'ordre
et aucun ne se chevauche : la liste est « triée et disjointe ».

On écrit l'invariant deux fois : en français dans le commentaire, et en Java dans une méthode privée ou réservée aux tests,
`invariantRespecte()`, qui renvoie `true` ou `false`. L'appeler à la fin de chaque méthode, pendant la mise au point, montre
le **premier** appel fautif au lieu du dernier symptôme.

## La preuve : une récurrence sur les appels

Voici la vie d'un planning, appel après appel :

| Nombre d'appels | Appel | Liste interne | Triée et disjointe ? |
|---|---|---|---|
| 0 | `new Planning()` | (vide) | oui |
| 1 | `reserver [480, 540)` | `[480, 540)` | oui |
| 2 | `reserver [600, 660)` | `[480, 540)` `[600, 660)` | oui |
| 3 | `reserver [540, 600)` | `[480, 540)` `[540, 600)` `[600, 660)` | oui |
| 4 | `reserver [500, 520)` : refusé | inchangée | oui |
| 5 | `annuler [540, 600)` | `[480, 540)` `[600, 660)` | oui |

Ce tableau est un exemple, pas une preuve : il ne dit rien du sixième appel, ni d'un autre planning. On veut démontrer P(n) :
« après n appels, **quels qu'ils soient**, la liste est triée et disjointe », pour tout entier n.

- **Base**, P(0) : juste après le constructeur, l'invariant est vrai. Ici la liste est vide : il n'y a aucune paire de
  voisins, donc aucune qui viole la règle.
- **Hérédité**, de P(n) à P(n + 1) : on suppose l'invariant vrai avant un appel, et on démontre qu'il l'est encore après.
  On ne sait pas quelle méthode est appelée : il faut donc un cas **par méthode publique**.

Traitons le cas d'`annuler`, qui retire un créneau de la liste. L'**hypothèse** : avant l'appel, la liste est triée et
disjointe.

1. Si le créneau n'est pas dans la liste, rien ne change : l'invariant reste vrai.
2. Sinon, on retire le créneau r. S'il était le premier ou le dernier, aucune paire de voisins n'apparaît.
3. S'il avait deux voisins, a avant et b après, une seule paire nouvelle apparaît : (a, b). L'hypothèse donne deux faits : a finit
   au plus tard au début de r, et r finit au plus tard au début de b. Comme r commence avant de finir, a finit avant le
   début de b. Avec les nombres du tableau : 540 ≤ 540, puis 540 < 600, puis 600 ≤ 600, donc 540 ≤ 600.
4. Toutes les autres paires de voisins existaient déjà : elles sont dans l'ordre par hypothèse.

L'invariant est donc vrai après `annuler`. Une fois chaque méthode traitée ainsi, les dominos tombent : le constructeur donne
P(0), n'importe quel premier appel donne P(1), le suivant P(2), et ainsi de suite, **sans limite** d'appels.

## Ce qui rend la preuve fausse

- **Supposer l'invariant à la fin.** On a le droit de le supposer au **début** de l'appel, jamais à la fin : c'est justement
  ce qu'on démontre.
- **Oublier un cas** : la base, une méthode publique, ou la sortie par une exception. Un appel refusé doit laisser l'état
  permis. Le plus simple : tout vérifier **avant** de modifier quoi que ce soit.
- **Laisser sortir la liste interne.** La récurrence suppose que l'état ne change que par les méthodes de la classe. Si
  `creneaux()` renvoie la vraie liste, l'appelant la modifie sans passer par aucun des cas démontrés. Même danger si le
  constructeur garde une liste reçue. On copie à l'entrée, avec
  `new ArrayList<>(recue)`, et à la sortie, avec `List.copyOf(creneaux)`.

À l'intérieur d'une méthode, l'invariant peut être faux un instant ; il doit être rétabli avant qu'elle ne rende la main.

## L'invariant rend le code plus simple

Chaque méthode a le droit de **compter** sur l'invariant. Dans une liste triée et disjointe, un nouveau créneau ne peut gêner
que ses futurs voisins : inutile de tout comparer. Quand la structure est triée par clé, une `TreeMap` trouve ces voisins en
temps logarithmique. Avec les clés 480, 600 et 720, associées à `A`, `B` et `C` :

| Appel | Réponse | Sens |
|---|---|---|
| `floorEntry(650)` | `600=B` | l'entrée de plus grande clé ≤ 650 |
| `ceilingEntry(601)` | `720=C` | l'entrée de plus petite clé ≥ 601 |
| `higherEntry(600)` | `720=C` | l'entrée de plus petite clé strictement supérieure à 600 |
| `floorEntry(100)` | `null` | aucune entrée ne convient |

Chaque entrée répond à `getKey()` et `getValue()`.
