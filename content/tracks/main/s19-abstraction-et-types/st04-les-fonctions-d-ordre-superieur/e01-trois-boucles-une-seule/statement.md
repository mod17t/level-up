## Exemple commenté : trois boucles, une seule

Trois lignes de production corrigent leurs mesures. Chacune a recopié la même boucle :

```java
List<Double> ligneA = new ArrayList<>();
for (Double m : mesures) {
    ligneA.add(Math.min(m + 40, 3400));          // décalage, puis plafond de l'appareil
}
List<Double> ligneB = new ArrayList<>();
for (Double m : mesures) {
    ligneB.add(m - 25);                          // décalage seul
}
List<Double> ligneC = new ArrayList<>();
for (Double m : mesures) {
    ligneC.add(Math.min(m, 3200));               // plafond seul
}
```

**Première étape : trouver ce qui change.** Tout est identique, sauf l'expression donnée à `add`. C'est une fonction :
une mesure entre, une mesure sort. Elle devient un paramètre.

```java
static List<Double> corriger(List<Double> mesures, Function<Double, Double> correction) {
    List<Double> corrigees = new ArrayList<>();
    for (Double m : mesures) {
        corrigees.add(correction.apply(m));
    }
    return corrigees;
}
```

**Deuxième étape : fabriquer les corrections.** Les lignes A et B décalent toutes deux, d'un écart différent. Une
méthode reçoit l'écart et renvoie la fonction :

```java
static Function<Double, Double> decaler(double ecart) {
    return x -> x + ecart;
}

static Function<Double, Double> plafonner(double max) {
    return x -> Math.min(x, max);
}
```

**Troisième étape : combiner.** Chaque ligne se lit maintenant comme une phrase :

```java
List<Double> mesures = List.of(3000.0, 3380.0);
corriger(mesures, decaler(40).andThen(plafonner(3400)));     // ligne A : [3040.0, 3400.0]
corriger(mesures, decaler(-25));                             // ligne B : [2975.0, 3355.0]
corriger(mesures, plafonner(3200));                          // ligne C : [3000.0, 3200.0]
```

Une quatrième ligne n'aura pas de boucle à écrire. Et si la boucle a un bogue, il se corrige à un seul endroit.
