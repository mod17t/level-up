## Du cas choisi au cas cherché

Les tests JUnit de la saison 18 sont des **exemples** : une entrée choisie, une réponse calculée à la main. Ils
n'attrapent que les bogues auxquels on a pensé. Voici un tri de mesures, et le test qu'on écrit sans y réfléchir :

```java
static List<Integer> trier(List<Integer> mesures) {
    return new ArrayList<>(new TreeSet<>(mesures));      // TreeSet : un ensemble trié
}

assertEquals(List.of(1800, 2600, 3200), trier(List.of(3200, 1800, 2600)));      // passe
```

Le test passe, et le tri est faux : un ensemble ne garde qu'un exemplaire de chaque valeur. Personne n'a pensé aux
doublons. Une **propriété** est une phrase vraie pour **toutes** les entrées permises, un « pour tout » de la saison 14 :
« la liste triée a autant d'éléments que la liste reçue ». On ne peut pas essayer toutes les listes, mais le programme
peut en essayer des centaines, et **un seul contre-exemple** suffit à réfuter la phrase.

```java
@Test
void memeNombreDElements() {
    Random hasard = new Random(2026);
    for (int essai = 0; essai < 500; essai++) {
        List<Integer> liste = mesures(hasard);
        assertEquals(liste.size(), trier(liste).size(), "graine 2026, essai " + essai + ", liste " + liste);
    }
}
```

Il échoue : `graine 2026, essai 3, liste [3, 1, 4, 3, 4, 4, 1]`, attendu 7, obtenu 3. S'il était passé, il n'aurait rien
**prouvé** : 500 essais sans contre-exemple, c'est tout ce qu'on saurait.

## Où trouver des propriétés

On ne connaît pas la réponse attendue, puisque l'entrée est tirée au hasard. Quatre familles aident à en parler
quand même :

| Famille | La question à se poser | Exemple |
|---|---|---|
| Aller-retour | Existe-t-il une opération qui défait celle-ci ? | `lire(ecrire(puce))` redonne la puce |
| Invariant | Qu'est-ce qui est toujours vrai du résultat ? | la liste triée est croissante |
| Modèle simple | Existe-t-il une version lente mais sûre ? | la recherche rapide répond comme une boucle |
| Idempotence | Refaire l'opération change-t-il quelque chose ? | trier une liste triée ne change rien |

Une propriété vraie peut être **trop faible**. « Le résultat est croissant » est vraie d'une méthode qui renvoie toujours
une liste vide ; « même nombre d'éléments » est vraie d'une méthode qui ne trie pas. Pour chaque propriété, demande-toi :
quelle méthode **absurde** la respecte ? Puis ajoute celle qui l'attrape.

## Écrire un générateur

`new Random(2026)` crée un générateur dont la **graine** est 2026 : comme en Python à la saison 17, la même graine redonne
la même suite de tirages. `nextInt(n)` renvoie un entier de 0 à n − 1, `nextBoolean()` vrai ou faux.

```java
static List<Integer> mesures(Random hasard) {
    List<Integer> liste = new ArrayList<>();
    int longueur = hasard.nextInt(9);            // de 0 à 8 : la liste vide aussi
    for (int i = 0; i < longueur; i++) {
        liste.add(hasard.nextInt(5));            // de 0 à 4 : peu de valeurs, donc des doublons
    }
    return liste;
}
```

- **La graine est fixée**, ou au moins affichée : sinon, un échec observé une nuit ne revient jamais.
- **Peu de valeurs différentes.** Avec `nextInt(1_000_000)`, les 500 essais passent tous : deux valeurs égales sur un
  million, dans une liste de huit, n'arrivent presque jamais. Le bogue est là, le générateur ne le montre pas.
- **Les cas limites exprès.** Pour une règle « au moins 3000 », tire souvent 2999, 3000 et 3001, pas un nombre
  quelconque. On écrit par exemple `3000 + hasard.nextInt(3) - 1`.

## Générer un arbre

Pour un type récursif, le générateur est récursif. Un paramètre `profondeur` diminue à chaque appel : à zéro, on tire une
feuille, et la récursion s'arrête toujours. Voici une petite expression, avec ses feuilles et ses nœuds :

```java
sealed interface Expr {
    record Nombre(int valeur) implements Expr {}
    record Oppose(Expr e) implements Expr {}
    record Somme(Expr gauche, Expr droite) implements Expr {}
}

static Expr expression(Random hasard, int profondeur) {
    if (profondeur == 0) {
        return new Expr.Nombre(hasard.nextInt(3));
    }
    return switch (hasard.nextInt(3)) {
        case 0 -> new Expr.Nombre(hasard.nextInt(3));                       // un arbre peut être court
        case 1 -> new Expr.Oppose(expression(hasard, profondeur - 1));
        default -> new Expr.Somme(expression(hasard, profondeur - 1), expression(hasard, profondeur - 1));
    };
}
```

Ici, `default` est obligatoire : `nextInt(3)` est un `int`, et le compilateur ne sait pas qu'il s'arrête à 2.

## Réduire un contre-exemple

`[3, 1, 4, 3, 4, 4, 1]` fait échouer le tri, mais lequel de ces sept nombres est coupable ? **Réduire**, c'est retirer des
morceaux tant que l'échec demeure. On essaie d'abord de gros blocs, puis de plus petits :

| Liste gardée | On retire | Reste | Échoue encore ? |
|---|---|---|---|
| `[3, 1, 4, 3, 4, 4, 1]` | les trois premiers | `[3, 4, 4, 1]` | oui : on garde le reste |
| `[3, 4, 4, 1]` | le bloc `3, 4` | `[4, 1]` | non : on remet le bloc |
| `[3, 4, 4, 1]` | `3` tout seul | `[4, 4, 1]` | oui |
| `[4, 4, 1]` | un `4`, puis l'autre | `[4, 1]` | non, deux fois |
| `[4, 4, 1]` | `1` | `[4, 4]` | oui |

`[4, 4]` : le bogue saute aux yeux. On s'arrête après un tour complet, élément par élément, où **aucun** retrait ne garde
l'échec : un retrait refusé au début peut devenir possible une fois les autres faits. Les gros blocs servent à la
vitesse : si 10 000 éléments contiennent un seul coupable, retirer une moitié en écarte 5 000 en un essai.

Une règle de tri se réduit de la même façon : on remplace un nœud par l'une de ses parties, tant que l'échec demeure.
