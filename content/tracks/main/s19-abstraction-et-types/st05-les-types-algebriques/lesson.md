## Ce qu'une lambda ne sait pas dire

À la saison 18, un critère de tri était une lambda : `p -> p.frequence() >= 3000`. On peut l'appeler, on ne peut pas
la **regarder** : ni l'afficher pour un commercial, ni la simplifier. Ici, la règle devient une **donnée**, un petit
arbre comme les zones imbriquées de la saison 15, que plusieurs fonctions parcourent : l'une l'évalue, une autre
l'écrit en français. Il faut deux outils : une façon de dire « ceci **ou** cela », et une façon de traiter chaque cas.

## Un « et » multiplie, un « ou » additionne

Un record est un « **et** » : une valeur porte tous ses composants. `record Essai(boolean alimente, Categorie c)`
a 2 × 4 = 8 valeurs, puisque chacun des 2 booléens va avec chacune des 4 catégories. Une **interface scellée** est
un « **ou** » : une valeur est l'un des cas de la liste. Avec un cas `Arrete()` sans composant (1 valeur) et un cas
`EnMarche(Categorie c)` (4 valeurs), on obtient 1 + 4 = 5 valeurs. Ces types, faits de « et » et de « ou »,
s'appellent des **types algébriques**, à cause de ces multiplications et de ces additions.

Compter sert à voir les **états impossibles**. `record Mesure(boolean reussie, int mhz, String cause)` accepte
`(true, 3100, "sonde débranchée")` : réussie, avec une cause d'échec. Que faut-il croire ? Avec un « ou », cette
valeur ne s'écrit pas :

```java
public sealed interface Mesure {
    record Reussie(int mhz) implements Mesure {}
    record Echouee(String cause) implements Mesure {}
}
```

`sealed` (« scellée ») ferme la liste : seuls les types écrits dans ce fichier peuvent implémenter `Mesure` (ou ceux
que l'on nomme après `permits`, s'ils sont ailleurs). Un `record Annulee() implements Mesure {}` dans un autre fichier
ne compile pas. On crée une valeur avec `new Mesure.Reussie(3100)`.

## Le switch à motifs, pas à pas

**1. Le switch qui renvoie une valeur**, déjà vu sur un enum : `case PREMIUM -> 1;`. Une flèche, une valeur, et un
`;` après l'accolade finale, car tout le `switch` est une expression.

**2. Tester le type.** Comme `autre instanceof Coordonnee c`, un `case` peut nommer un type et une variable :

```java
case Mesure.Reussie r -> r.mhz() + " MHz";
```

**3. Ouvrir le record.** On peut nommer directement ses composants, dans l'ordre de sa déclaration :

```java
static String afficher(Mesure mesure) {
    return switch (mesure) {
        case Mesure.Reussie(int mhz) -> mhz + " MHz";
        case Mesure.Echouee(String cause) -> "échec : " + cause;
    };
}
```

**4. Préciser.** `case Mesure.Reussie(int mhz) when mhz >= 3200 -> …` ne prend que les mesures qui vérifient la
condition. Et un motif peut en contenir un autre : `case Regle.Non(Regle.Constante(boolean valeur)) -> …` prend une
négation **dont la partie est une constante**. Les `case` sont essayés de haut en bas : du plus précis au plus général.
Dans l'ordre inverse, le compilateur refuse (`this case label is dominated by a preceding case label`).
Avec `import silice.Regle.Non;` en tête de fichier, on écrit `Non` au lieu de `Regle.Non`.

## Un cas oublié ne compile pas

Retire la branche `Echouee` : `the switch expression does not cover all possible input values`. Comme la liste est
fermée, le compilateur sait que les deux branches suffisent, et qu'une seule ne suffit pas : le `switch` doit être
**exhaustif**. Un `default` fait taire ce contrôle : le jour où l'on ajoute `Annulee`, il l'avale en silence. Sans lui,
chaque `switch` à compléter devient une erreur de compilation, avec son numéro de ligne.

## La récursion suit la forme du type

```java
public sealed interface Regle {
    record Constante(boolean valeur) implements Regle {}         // toujours, jamais
    record FrequenceMin(int mhz) implements Regle {}             // au moins … MHz
    record ConsommationMax(int mw) implements Regle {}           // au plus … mW
    record DansCategorie(Categorie categorie) implements Regle {}
    record Non(Regle regle) implements Regle {}
    record Et(Regle gauche, Regle droite) implements Regle {}
    record Ou(Regle gauche, Regle droite) implements Regle {}
}
```

Quatre cas sont des **feuilles**. Les trois autres sont des **nœuds**, qui contiennent des règles plus petites :
`new Regle.Et(new Regle.FrequenceMin(3000), new Regle.ConsommationMax(1500))` est un petit arbre. Une fonction sur une
règle a une branche par cas, et un appel récursif par sous-règle. Combien une règle a-t-elle de conditions ?

```java
static int conditions(Regle regle) {
    return switch (regle) {
        case Regle.Constante c -> 0;
        case Regle.FrequenceMin f -> 1;
        case Regle.ConsommationMax c -> 1;
        case Regle.DansCategorie d -> 1;
        case Regle.Non(Regle r) -> conditions(r);
        case Regle.Et(Regle gauche, Regle droite) -> conditions(gauche) + conditions(droite);
        case Regle.Ou(Regle gauche, Regle droite) -> conditions(gauche) + conditions(droite);
    };
}
```

## La preuve aussi : la récurrence structurelle

Soit `miroir(r)`, la règle où l'on échange gauche et droite dans chaque `Et` et chaque `Ou`. Répond-elle comme `r` ?
Appelons P(r) la phrase « pour toute puce, `miroir(r)` et `r` donnent la même réponse ». On ne peut pas essayer toutes
les règles, alors on suit la forme du type, comme à la saison 14 :

1. **Base, les feuilles.** Rien à échanger : `miroir(r)` est `r`. P(r) est vraie.
2. **Hérédité, les nœuds.** Pour `Et(g, d)`, on **suppose** P(g) et P(d) : g et d sont plus petites. Le miroir est
   `Et(miroir(d), miroir(g))`. Par hypothèse, il répond comme `Et(d, g)`, donc comme `Et(g, d)` : « d et g » dit la
   même chose que « g et d ». Même raisonnement pour `Ou`, et pour `Non`, dont la partie répond comme avant.

Toute règle est faite de feuilles assemblées par des nœuds : en remontant, P est vraie partout. Un cas du type, une
branche du code, un cas de la preuve.

## Nier un « et », nier un « ou »

Les **lois de De Morgan** (saison 14) disent comment une négation entre dans une parenthèse : elle change le « et » en
« ou », et le « ou » en « et ». Avec 1 pour « accepte » et 0 pour « refuse » :

| g | d | non (g et d) | (non g) ou (non d) | non (g ou d) | (non g) et (non d) |
|---|---|---|---|---|---|
| 1 | 1 | 0 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 | 0 | 0 |
| 0 | 1 | 1 | 1 | 0 | 0 |
| 0 | 0 | 1 | 1 | 1 | 1 |

En mots : une puce n'est pas « rapide **et** sobre » dès qu'elle est lente **ou** gourmande ; une seule raison suffit.
