## Ce qui sert des étapes précédentes

Le tableau associatif de l'étape 3 compte en O(1). Pour une plage de longueur fixe, une **fenêtre glissante**
suffit : on la fait avancer d'une case en ajoutant l'élément qui entre et en retirant celui qui sort (la saison 8
en fera une technique complète). Ici, les questions portent sur **n'importe quelle plage**, dans n'importe quel
ordre, des milliers de fois : relire la plage à chaque question coûte O(n) par question.

## Précalculer les préfixes

On calcule une seule fois `prefix[i]`, la somme des `i` premières valeurs :

```php
$prefix = [0];
foreach ($events as $count) {
    $prefix[] = $prefix[count($prefix) - 1] + $count;
}
```

```text
minute         0    1    2    3    4
$events        3    0    5    2    4
$prefix   0    3    3    8   10   14
```

Le tableau a **n + 1** cases : `prefix[0] = 0` est le préfixe vide.

## Garder le précalcul dans un objet

Le précalcul ne sert que s'il est fait **une fois** et réutilisé par toutes les questions. Il faut donc le garder
quelque part entre deux questions : c'est le rôle d'un **objet**. Jusqu'ici, tes classes n'avaient que des
méthodes `static`, appelées avec `::`. Cette fois, la classe a une **propriété** (une donnée propre à chaque
objet), remplie par le **constructeur** au moment du `new`, puis lue par les méthodes avec `$this` :

```php
final class Totals
{
    private array $sums = [];                 // propriété privée : seul l'objet y touche

    public function __construct(array $values)
    {
        // … le précalcul, une seule fois : remplir $this->sums à partir de $values …
    }

    public function answer(int $i): int       // chaque question relit $this->sums, sans tout recalculer
    {
        return $this->sums[$i];
    }
}

$t = new Totals([3, 0, 5]);   // appelle __construct
$t->answer(2);                // appelle answer sur l'objet $t
```

Si `new`, `$this`, `private` ou le constructeur ne te sont pas familiers, lis la fiche « Les classes en PHP »
avant les exercices : elle reprend tout depuis le début.

## Lire une plage en O(1)

La somme des minutes `a` à `b` incluses est ce que le préfixe `b + 1` contient en plus du préfixe `a` :

```php
$sum = $prefix[$b + 1] - $prefix[$a];   // minutes 1 à 3 : 10 - 3 = 7
```

Coût : O(n) une fois, puis O(1) par question. Pour 100 000 questions sur 100 000 minutes, environ 200 000
opérations au lieu de plusieurs milliards.

## Compter les plages qui totalisent k

La plage `[a, b]` totalise `k` exactement quand `prefix[b + 1] - prefix[a] = k`, c'est-à-dire quand un préfixe
**plus ancien** vaut `prefix[b + 1] - k`. En parcourant les préfixes dans l'ordre, un tableau associatif
`valeur => nombre de fois vue` répond à « combien de préfixes plus anciens valent cela ? » en O(1). Total : O(n),
quelles que soient les valeurs, même négatives.

## Le tableau des différences

L'idée inverse, pour **modifier** des plages : ajouter `v` aux minutes `a` à `b`, c'est écrire `+v` en `a` et
`-v` en `b + 1` dans un tableau de différences. Après toutes les modifications, **une** somme cumulée reconstruit
chaque minute. Mille plages, un seul passage final.

## Les pièges

- Le décalage d'un indice : la plage `[a, b]` se lit `prefix[b + 1] - prefix[a]`, pas `prefix[b] - prefix[a]`.
- Oublier le préfixe vide : les plages qui commencent à la minute 0 ne sont plus comptées.
- Sommes très grandes : en PHP, un `int` tient sur 64 bits, mais garde un œil sur les dépassements en Java.
