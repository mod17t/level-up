---
title: Les types algébriques
level: 4
kind: conceptual
minutes: 9
summary: "Décrire une donnée avec des « et » (records) et des « ou » (interfaces scellées), compter ses valeurs pour chasser les états impossibles, la traiter par un switch à motifs exhaustif, et démontrer par récurrence structurelle."
seeAlso: [java.classes, maths.recurrence, algo.recursion, maths.denombrement, conception.invariants]
---
## Deux façons d'assembler

- Un **record** est un « et » : il porte tous ses composants. Ses nombres de valeurs se **multiplient**.
- Une **interface scellée** est un « ou » : une valeur est l'un des cas. Les nombres de valeurs s'**additionnent**.

```java
public sealed interface Etat {
    record Arrete() implements Etat {}                         // 1 valeur
    record EnMarche(Categorie categorie) implements Etat {}    // 4 valeurs : PREMIUM, STANDARD, ECO, REBUT
    record EnPanne(boolean urgente) implements Etat {}         // 2 valeurs
}                                                              // en tout : 1 + 4 + 2 = 7
```

`sealed` ferme la liste des cas : ceux du fichier, ou ceux nommés après `permits`.

## Les états impossibles

`record Etat(boolean enMarche, Categorie categorie, boolean urgente)` a 2 × 4 × 2 = 16 valeurs pour 7 situations
réelles : les 9 autres sont des façons d'écrire n'importe quoi, ou deux fois la même chose. Un type qui n'a que les
bonnes valeurs évite de les vérifier partout.

## Le switch à motifs

```java
static String afficher(Etat etat) {
    return switch (etat) {
        case Etat.Arrete a -> "à l'arrêt";                                  // teste le type
        case Etat.EnMarche(Categorie categorie) -> "trie " + categorie;      // ouvre le record
        case Etat.EnPanne(boolean urgente) when urgente -> "à réparer";     // ajoute une condition
        case Etat.EnPanne p -> "en attente";
    };
}
```

- les `case` sont essayés de haut en bas, du plus précis au plus général ;
- un motif peut en contenir un autre : `case Non(Constante(boolean valeur)) -> …` ;
- le `switch` doit être **exhaustif** : sans `default`, un cas ajouté au type devient une erreur de compilation à
  chaque endroit à compléter. Une branche `when` seule ne couvre pas son cas ;
- `default` reste utile pour dire « tous les autres, y compris les futurs », quand c'est vraiment ce qu'on veut.

## Les types récursifs

Un cas peut contenir le type lui-même : `record Et(Regle gauche, Regle droite) implements Regle {}`. Les valeurs sont
alors des arbres. Le code suit la forme du type : une branche par cas, un appel récursif par partie.

La preuve suit la même forme, c'est la **récurrence structurelle** :

1. **Base** : la propriété est vraie pour chaque cas sans partie du même type (les feuilles).
2. **Hérédité** : pour chaque autre cas, on la suppose vraie pour ses parties, et on la démontre pour le tout.

## Quand l'éviter

Une liste fermée convient quand les **cas** sont stables et que les **fonctions** s'ajoutent (évaluer, afficher,
simplifier). Si ce sont les cas qui arrivent sans cesse, écrits par d'autres équipes, une interface ouverte avec ses
méthodes vaut mieux : chaque nouveau cas apporte son propre code.
