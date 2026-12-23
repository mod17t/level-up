---
title: Les classes en PHP
level: 2
kind: procedural
minutes: 10
summary: "Écrire une classe : propriétés, visibilité (public, private), constructeur et promotion des propriétés, $this, création avec new, méthodes et constantes statiques avec self::."
seeAlso: [php.syntaxe-moderne, conception.invariants]
---
## Une classe, des objets

Une **classe** est un plan ; un **objet** est une chose construite d'après ce plan, avec ses propres données.

```php
final class Counter
{
    private int $count = 0;                 // une propriété : une donnée de chaque objet

    public function add(int $n): void       // une méthode : une fonction qui agit sur l'objet
    {
        $this->count += $n;
    }

    public function count(): int
    {
        return $this->count;
    }
}

$a = new Counter();   // new crée un objet
$b = new Counter();   // un second objet, avec son propre compteur
$a->add(3);
$a->add(2);
echo $a->count();     // 5
echo $b->count();     // 0 : $b n'a pas bougé
```

- **`$this`** désigne, à l'intérieur d'une méthode, l'objet sur lequel elle a été appelée : `$a->add(3)` modifie
  le compteur de `$a`, pas celui de `$b`.
- **`->`** accède à une propriété ou à une méthode d'un objet. On écrit `$this->count`, sans `$` devant `count`.
- **`final`** interdit d'hériter de la classe ; c'est le choix par défaut de ce parcours (saison 6).

## Visibilité

- **`public`** : utilisable de partout.
- **`private`** : utilisable seulement à l'intérieur de la classe. `$a->count = -4;` lève une `Error`.

On rend les propriétés `private` et on n'expose que des méthodes : l'objet décide seul de ce qui peut changer.

## Le constructeur

`__construct` est appelé par `new`, une seule fois, avec les arguments donnés :

```php
final class Playlist
{
    private array $titles;
    private int $total;

    public function __construct(array $titles)
    {
        $this->titles = $titles;
        $this->total = count($titles);   // calculé une fois, à la création
    }

    public function total(): int
    {
        return $this->total;
    }
}

$p = new Playlist(['Aube', 'Brume']);   // __construct reçoit ['Aube', 'Brume']
echo $p->total();                       // 2
```

**Promotion des propriétés** : quand le constructeur ne fait que recopier ses paramètres, PHP 8 permet de déclarer
la propriété directement dans la liste des paramètres :

```php
final class Camera
{
    public function __construct(
        private string $id,
        public readonly int $zone,   // readonly : écrite une fois, au constructeur, puis plus jamais
    ) {}
}
```

C'est exactement la même chose que déclarer `private string $id;`, puis écrire `$this->id = $id;` dans le
constructeur.

## static et self

Une méthode **`static`** appartient à la classe, pas à un objet : on l'appelle avec `::`, sans `new`, et elle n'a
pas de `$this`. C'est ce que tu écris depuis la saison 2 avec des classes comme `VehicleSearch::byPlatePrefix(…)`.

```php
final class Minutes
{
    public const PER_DAY = 1440;              // une constante de classe

    public static function clamp(int $m): int
    {
        return max(0, min($m, self::PER_DAY - 1));   // self:: désigne la classe elle-même
    }
}

Minutes::clamp(2000);   // 1439
```

**`self::`** désigne la classe dans son propre code : `self::PER_DAY`, `self::clamp(…)`, ou `new self(…)` pour
créer un objet de cette classe depuis une méthode statique (saison 6).
