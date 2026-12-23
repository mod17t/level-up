## Écrire un calcul avec des lettres

Une lettre remplace un nombre qu'on ne connaît pas encore, comme une variable dans le code. Deux conventions
reviennent partout :

- le signe × disparaît entre un nombre et une lettre, ou devant une parenthèse : `3x` veut dire `3 × x`, et
  `n(n + 1)` veut dire `n × (n + 1)`. En PHP, il ne disparaît jamais : `3x` s'écrit `3 * $x` ;
- **la distributivité** : multiplier une somme, c'est multiplier chacun de ses termes. `3(x + 2) = 3x + 6`, et
  `n(n + 1) = n² + n`. Dans l'autre sens, on **factorise** : `12n + 8n = (12 + 8)n = 20n`.

## Une équation est une balance

Une équation est une égalité qui contient une **inconnue**, souvent appelée x ou n : `3x + 5 = 20`. La
résoudre, c'est trouver la valeur de x qui rend les deux côtés égaux.

Imagine une balance en équilibre. Tu peux tout faire, à condition de faire **la même chose des deux côtés** :
ajouter, retirer, multiplier, diviser (par autre chose que zéro). Le but est d'isoler x.

```text
3x + 5 = 20
3x     = 15        on retire 5 des deux côtés
 x     = 5         on divise les deux côtés par 3
```

Puis on **vérifie** en remplaçant : 3 × 5 + 5 = 20. C'est toujours possible, et ça attrape la plupart des
erreurs de calcul.

## Mettre un problème en équation

Un organisateur loue une salle 300 € et fait payer 12 € par joueur. Combien de joueurs pour encaisser 900 € ?

1. **Nommer l'inconnue** : n, le nombre de joueurs.
2. **Traduire** : les inscriptions rapportent `12n`.
3. **Écrire l'égalité** : `12n = 900`, donc n = 75.
4. **Vérifier et relire la question** : 12 × 75 = 900. Faut-il un entier ? Oui, ça tombe bien.

Si l'énoncé avait demandé 910 €, on trouverait n = 75,83… : aucun nombre **entier** de joueurs ne donne
exactement 910 €. La vraie question devient alors « combien au minimum pour encaisser **au moins** 910 € ? ».
C'est une inégalité.

## Les inégalités

Une inégalité compare avec `<`, `>`, `≤` ou `≥`. Elle se résout comme une équation, à **une** exception près.

```text
2x + 1 > 9   →   2x > 8   →   x > 4
```

L'exception : **multiplier ou diviser par un nombre négatif retourne le sens**. Comme 2 < 3, mais −2 > −3.

```text
−2x < 6   →   x > −3        (on a divisé par −2 : « < » devient « > »)
```

Vérifie avec une valeur : x = 0 donne −2 × 0 = 0 < 6, vrai, et 0 est bien plus grand que −3.

## Le seuil entier

La question la plus fréquente en programmation : **le plus petit entier** qui vérifie une inégalité.

Un tournoi coûte 400 € de frais fixes, plus 7 € par joueur (repas, arbitrage). Chaque joueur paie 15 €. À partir
de combien de joueurs est-on à l'équilibre ?

```text
recettes ≥ dépenses
15n ≥ 400 + 7n
 8n ≥ 400          on retire 7n des deux côtés
  n ≥ 50
```

Avec 410 € de frais : `8n ≥ 410`, `n ≥ 51,25`. Le plus petit **entier** est 52 : on arrondit vers le haut.
Vérification : 8 × 51 = 408 < 410, mais 8 × 52 = 416 ≥ 410.

## Les cas qui n'ont pas de solution

Avant de diviser, regarde le **coefficient** de n (ici, 15 − 7 = 8, ce que chaque joueur rapporte en plus de ce
qu'il coûte) :

- **positif** : un seuil existe, on divise et on arrondit vers le haut ;
- **nul ou négatif** : chaque joueur rapporte moins qu'il ne coûte, ajouter des joueurs ne rapproche jamais de
  l'équilibre. Il n'y a de solution que si l'inégalité est **déjà** vraie pour n = 0.

Et si elle est vraie dès n = 0 (aucun frais fixe), la réponse est 0, pas 1.

## Arrondir vers le haut en entiers

En PHP, `ceil(410 / 8)` marche pour de petits nombres, mais passe par un nombre à virgule. Pour a ≥ 0 et b > 0,
l'arrondi vers le haut de a / b s'écrit en entiers exacts : `intdiv(a + b − 1, b)`, comme à l'étape 1.

## Et, ou, non : combiner des conditions

Une **condition** est une phrase qui est soit vraie, soit fausse : « n ≥ 10 ». Tu en écris déjà dans tes `if`. On
en combine plusieurs avec trois mots, qui existent en français, en maths et en PHP :

| En français | En maths | En PHP | Vraie quand… |
|---|---|---|---|
| A **et** B | A ∧ B | `$a && $b` | les deux sont vraies |
| A **ou** B | A ∨ B | `$a \|\| $b` | au moins l'une des deux est vraie |
| **non** A | ¬A | `!$a` | A est fausse |

Le « ou » des maths accepte les deux à la fois : « au moins 30 points ou au moins 10 victoires » est vrai pour une
équipe qui a les deux. Ce n'est pas le « fromage ou dessert » du restaurant, où l'on doit choisir.

Un encadrement est un « et » caché : « n est entre 11 et 50 » s'écrit 11 ≤ n ≤ 50, c'est-à-dire
`$n >= 11 && $n <= 50`.

Pour dire le **contraire** d'un « et », on passe au « ou », et inversement : « n n'est pas entre 11 et 50 » veut
dire « n < 11 **ou** n > 50 ». L'erreur classique, `$n < 11 && $n > 50`, n'est vraie pour aucun nombre.

## Si… alors, et si et seulement si

« **Si** A **alors** B » (on écrit A ⇒ B) est une promesse : chaque fois que A est vraie, B l'est aussi. Elle
n'est rompue que dans un seul cas, A vraie et B fausse. Quand A est fausse, la promesse ne dit rien, et on la
compte comme tenue.

Règle d'Arène : « si une équipe a au moins 30 points, alors elle est qualifiée ». Une équipe à 12 points, qualifiée
ou non, ne contredit pas la règle. Seule une équipe à 30 points ou plus **non** qualifiée la contredit. En PHP :

```php
$regleTenue = !($points >= 30) || $qualifiee;   // fausse seulement si 30 points ou plus ET pas qualifiée
```

Attention au sens : « si A alors B » ne dit **pas** « si B alors A ». Une équipe qualifiée n'a pas forcément 30
points (elle a pu être invitée).

« A **si et seulement si** B » (A ⇔ B) dit les deux sens à la fois : A et B sont toujours vraies ensemble ou
fausses ensemble. En PHP, deux booléens égaux : `$a === $b`. Chaque étape de la balance donne un « si et seulement
si » : 8n ≥ 400 si et seulement si n ≥ 50. C'est pour ça que la solution trouvée est la bonne, ni plus ni moins.

## Pour tout, il existe

« **Pour tout** score de la liste, le score est positif » (∀) : aucune exception. « **Il existe** un score nul »
(∃) : au moins un. En code, ce sont deux boucles :

```php
function tousPositifs(array $scores): bool        // pour tout
{
    foreach ($scores as $s) {
        if ($s < 0) {
            return false;   // une seule exception suffit à rendre la phrase fausse
        }
    }
    return true;
}

function existeUnZero(array $scores): bool        // il existe
{
    foreach ($scores as $s) {
        if ($s === 0) {
            return true;    // un seul exemple suffit à rendre la phrase vraie
        }
    }
    return false;
}
```

Pour montrer qu'un « pour tout » est faux, **un contre-exemple** suffit : « pour tout n ≥ 1, n² > n » est faux,
car n = 1 donne 1 > 1. Pour montrer qu'il est vrai, des exemples ne suffisent jamais : il faut tous les vérifier
(la boucle le fait pour une liste) ou un raisonnement (la balance le fait pour une inégalité). Le contraire de
« pour tout, P » est « il existe un cas où P est fausse ».

Un seuil se lit avec ces mots : « 52 joueurs est le seuil » veut dire « **pour tout** n ≥ 52, le tournoi est à
l'équilibre, et 51 ne suffit pas ». « Aucune solution » veut dire « il n'existe aucun n ».
