## Le pont avec la saison 5

Dans le contrôleur legacy de FlottO, un véhicule était un tableau : `$vehicle['insurance_monthly']`. Rien
n'empêchait d'y écrire `-45`, une chaîne vide ou d'oublier la clé. Chaque fonction qui recevait ce tableau devait
revérifier, et il suffisait d'en oublier une pour qu'une valeur absurde traverse toute l'application. C'est
exactement ce qui vient d'arriver à Scène avec un billet à `-1500`.

Cette saison, on passe de données qui **subissent** les règles à des objets qui les **garantissent**.

## Un invariant

Un **invariant** est une règle toujours vraie pour un objet. Pour Scène :

- un prix n'est jamais négatif ;
- un spectacle n'a jamais plus de places réservées que de places dans la salle ;
- un titre de spectacle n'est jamais vide.

Si l'objet garantit lui-même ses invariants, le reste du code peut lui faire confiance sans rien revérifier.

## Rappel : une classe en PHP

Propriétés, `public` et `private`, constructeur et promotion des propriétés, `$this`, `static` et `self::` : tout
cela est dans la fiche « Les classes en PHP » (saison 4, étape 6). Relis-la si l'un de ces mots n'est pas clair.
Cette étape ajoute deux idées : un constructeur **privé**, et une méthode statique qui crée l'objet avec
`new self(…)` après avoir vérifié ses arguments.

## Le constructeur garde la porte

```php
final class Price
{
    private function __construct(public readonly int $cents) {}

    public static function fromCents(int $cents): self
    {
        if ($cents < 0) {
            throw new InvalidArgumentException("Un prix ne peut pas être négatif : $cents");
        }
        return new self($cents);
    }
}

Price::fromCents(1500);   // un prix valide
Price::fromCents(-1500);  // InvalidArgumentException : l'objet n'existe jamais
```

- Le constructeur est **privé** : la seule façon de créer un prix passe par `fromCents`, qui vérifie.
- La propriété est **`readonly`** : une fois créé, le prix ne peut plus être modifié de l'extérieur
  (`$price->cents = -1` lève une `Error`).

## Valeur ou entité

Un **objet-valeur** (un prix, une date) se définit par sa valeur. Il est **immuable** : une « modification »
renvoie un nouvel objet, et l'ancien ne change pas.

```php
public function add(Price $other): self
{
    return new self($this->cents + $other->cents);
}
```

Une **entité** (un spectacle, une commande) a une identité et un état qui évolue. Ses propriétés sont **privées**, et
chaque méthode qui modifie l'état **vérifie d'abord**, modifie ensuite :

```php
public function book(int $seats): void
{
    if ($seats > $this->remaining()) {
        throw new DomainException('Plus assez de places');
    }
    $this->booked += $seats;   // on ne modifie qu'une fois la règle vérifiée
}
```

## Les montants en centimes

`0.1 + 0.2` vaut `0.30000000000000004` en PHP comme dans presque tous les langages : les nombres à virgule ne
représentent pas exactement la plupart des décimales. Un montant se stocke donc en **entier de centimes** (`1250`
pour 12,50 €), et ne passe en euros qu'au moment de l'afficher. Pour un pourcentage, on calcule en centimes puis on
arrondit une seule fois, avec `round`.
