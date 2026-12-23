## Le pont avec la saison 18

Tu as donné des lambdas à `filter`, `map` et `sort`. Une méthode qui reçoit une fonction, ou qui en renvoie une, est
dite **d'ordre supérieur**. PHP a `array_map` et `array_reduce`, Python a ses décorateurs. Ici, tu passes de l'autre
côté : c'est toi qui écris ces méthodes.

## Recevoir une fonction

```java
static <T> int compter(List<T> elements, Predicate<? super T> garde) {
    int n = 0;
    for (T e : elements) {
        if (garde.test(e)) n++;                  // on appelle la fonction reçue
    }
    return n;
}

int rapides = compter(puces, p -> p.frequence() >= 3000);
```

La boucle est écrite une fois ; ce qui change d'un usage à l'autre devient un paramètre. Pour appeler une fonction
reçue, on utilise la méthode de son interface :

| Interface | Reçoit → renvoie | Appel |
|---|---|---|
| `Function<T, R>` | un `T` → un `R` | `f.apply(x)` |
| `BiFunction<A, B, R>` | un `A` et un `B` → un `R` | `f.apply(a, b)` |
| `Predicate<T>` | un `T` → un `boolean` | `p.test(x)` |

`? super T` se lit « `T`, ou un type plus général ». Un `Predicate<Object>` sait tester n'importe quel objet, donc
aussi une `Puce` : autant l'accepter. Dans l'autre sens, `? extends R` se lit « `R`, ou un type plus précis ». Retiens :
`super` pour ce que la fonction **reçoit**, `extends` pour ce qu'elle **renvoie**. L'appel, lui, ne change pas.

## Renvoyer une fonction

```java
static Function<Double, Double> plafonner(double max) {
    if (max <= 0) throw new IllegalArgumentException("plafond invalide : " + max);
    return x -> Math.min(x, max);
}

Function<Double, Double> a3400 = plafonner(3400);
System.out.println(a3400.apply(3512.0));         // 3400.0
```

La lambda se souvient de `max` : on a **fixé un paramètre** d'avance. Il y a deux moments : la **fabrication**, une
seule fois (c'est là qu'on vérifie `max`), puis l'**appel**, pour chaque mesure. Si la lambda se souvient d'un objet
modifiable, on en garde une copie, comme à l'étape 3.

## Composer

```java
Function<Integer, Integer> f = x -> x + 10;
Function<Integer, Integer> g = x -> 2 * x;
f.andThen(g).apply(3);                           // (3 + 10) × 2 = 26 : f puis g
f.compose(g).apply(3);                           // (3 × 2) + 10 = 16 : g puis f
```

En maths, « f puis g » s'écrit `g∘f` et se lit « g rond f ». Par définition, `(g∘f)(x) = g(f(x))` : on part de
l'intérieur, donc f agit en premier. `Function.identity()` rend ce qu'on lui donne : la composer avec `f` donne `f`.

## Réduire une liste

Une **réduction** (*reduce*) part d'un **élément de départ** et absorbe les éléments un à un. Le total de
`[900, 1400, 700]`, avec 0 au départ et l'étape « absorbé + élément » :

| absorbé | élément | nouvel absorbé |
|---|---|---|
| 0 | 900 | 900 |
| 900 | 1400 | 2300 |
| 2300 | 700 | 3000 |

L'élément de départ est l'**élément neutre** de l'opération, celui qui ne change rien : 0 pour `+`, 1 pour `×`, `""`
pour coller des textes, `true` pour « et », `false` pour « ou ». C'est aussi la réponse pour une liste vide.

L'absorbé peut être d'un autre type que les éléments, une liste par exemple. `map(f)` part de `[]`, et chaque étape
ajoute `f(x)` au bout. `filter(p)` part de `[]`, et chaque étape ajoute `x` si `p(x)` est vrai. Avec un stream, on
écrit `mesures.stream().reduce(0, Integer::sum)`.

## Une loi se démontre

Une liste est soit vide, `[]`, soit un premier élément `x` suivi d'un `reste`. `[5, 8]` est 5 suivi de `[8]`, et `[8]`
est 8 suivi de `[]`. Deux égalités suffisent alors à définir `map` :

- (D0) `map(f)([]) = []`
- (D1) `map(f)(x suivi de reste) = f(x) suivi de map(f)(reste)`

Démontrons que `map(f)` garde la longueur, par récurrence structurelle (saison 14).

- **Base**, `[]` : par D0, le résultat est `[]`. Longueur 0 des deux côtés.
- **Hérédité** : prenons un `reste` quelconque, et supposons que `map(f)(reste)` a la longueur de `reste`. Par D1,
  le résultat pour `x suivi de reste` est `f(x)` suivi de `map(f)(reste)`. On a ajouté un élément de chaque côté :
  les longueurs restent égales.

La loi la plus utile : appliquer `map(f)` puis `map(g)` donne la même liste qu'un seul `map(g∘f)`. Avec les fonctions
ci-dessus et `[3, 5]` : `[13, 15]` puis `[26, 30]`, ou directement `[26, 30]`. Deux boucles deviennent une seule. Tu en
compléteras la preuve.

## Associative ou non

Une opération `⊕` est **associative** si la place des parenthèses ne compte pas : `(a ⊕ b) ⊕ c = a ⊕ (b ⊕ c)`. L'addition,
la multiplication, `max` et le collage de textes le sont. On peut alors couper la liste en morceaux, les réduire
séparément (en parallèle, par exemple), puis réunir les résultats. Chaque morceau part de l'élément de départ : s'il
n'est pas neutre, il est compté plusieurs fois.

## Quand une loi ne s'applique pas

- **La soustraction** n'est pas associative : `(9 - 4) - 2 = 3`, mais `9 - (4 - 2) = 7`.
- **La moyenne** ne se réduit pas par morceaux : la moyenne de 10 et 20 est 15, puis celle de 15 et 60 est 37,5. La
  vraie moyenne des trois est 30. On réduit ce qui s'additionne (la somme **et** le nombre), et on divise à la fin.
- **Les `double`** arrondissent : `(0.1 + 0.2) + 0.3` et `0.1 + (0.2 + 0.3)` diffèrent au dernier chiffre.
- **Un effet de bord** (afficher, compter, modifier une variable) dépend de l'ordre et du nombre des appels. Les lois
  parlent de fonctions **pures** : le même `x` donne toujours le même résultat, et rien d'autre ne change.
