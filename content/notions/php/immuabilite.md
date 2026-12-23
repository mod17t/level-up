---
title: Les objets immuables
level: 2
kind: procedural
minutes: 5
summary: Un objet qui ne change jamais après sa création ; « modifier » renvoie un nouvel objet, et l'ancien reste valable.
seeAlso: [conception.invariants, php.enums]
---
## `readonly`

```php
final readonly class Reading
{
    public function __construct(public int $km, public DateTimeImmutable $at) {}
}
```

Une classe `readonly` (PHP 8.2) rend toutes ses propriétés non modifiables après le constructeur : `$r->km = 5`
lève une `Error`.

## Les méthodes « with »

Pour « changer » un objet immuable, on en renvoie un nouveau :

```php
public function withKm(int $km): self
{
    return new self($km, $this->at);
}
```

C'est le principe de `DateTimeImmutable::modify` et de `Price::add` : l'original ne bouge pas.

## Pourquoi c'est précieux

- Un objet partagé entre plusieurs morceaux de code ne peut pas être modifié dans leur dos.
- Les invariants vérifiés au constructeur restent vrais pour toujours.
- On peut garder l'historique : chaque version est un objet distinct.

Attention : `readonly` protège la **propriété**, pas l'objet qu'elle contient. Une propriété `readonly` qui contient
un `DateTime` (mutable) peut encore voir cette date changer ; d'où `DateTimeImmutable`.
