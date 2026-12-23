---
title: Interfaces et polymorphisme
level: 2
kind: procedural
minutes: 5
summary: Un contrat commun à plusieurs classes, qui permet de remplacer un switch sur un type par un appel de méthode.
seeAlso: [conception.composition, conception.solid]
---
## Le contrat

Une **interface** liste des méthodes sans les écrire. Chaque classe qui l'implémente fournit sa version. Le code qui
reçoit l'interface appelle la méthode sans savoir quelle classe se cache derrière : c'est le **polymorphisme**.

```php
interface PricingRule
{
    public function apply(Price $price): Price;
}

final class PercentDiscount implements PricingRule
{
    public function __construct(private readonly int $percent) {}
    public function apply(Price $price): Price { return $price->withDiscount($this->percent); }
}
```

C'est l'interface du cours de la saison 6 : chaque remise de Scène est une classe qui reçoit un `Price` et en
renvoie un autre.

## Remplacer un switch sur un type

Un `switch ($type)` ou un `match ($type)` qui revient à plusieurs endroits du code est un signal : chaque nouveau
cas oblige à retrouver et modifier tous ces endroits. Avec une interface, un nouveau cas est **une nouvelle
classe**, et le code existant ne bouge pas.

## Quand ne pas en mettre

Une interface a un coût : un fichier et une indirection de plus. Elle vaut la peine quand il existe **plusieurs
implémentations**, ou quand on veut remplacer une dépendance dans les tests (une horloge, un envoi d'e-mail). Une
interface pour une seule classe qui ne changera jamais n'apporte rien.
