---
title: Composer plutôt qu'hériter
level: 2
kind: conceptual
minutes: 5
summary: Assembler de petits objets qui partagent une interface plutôt qu'empiler des sous-classes pour chaque combinaison.
seeAlso: [conception.interfaces]
---
## Le problème de l'héritage

Un tarif étudiant, un tarif du week-end, un tarif étudiant le week-end… Avec l'héritage, chaque **combinaison**
devient une sous-classe : 3 règles donnent jusqu'à 7 classes, et une règle de plus double presque le nombre.
L'héritage lie aussi fortement la sous-classe aux détails de sa classe mère.

## La composition

Chaque règle est une petite classe qui implémente la même interface. Une classe de plus les **assemble** :

```php
final class ChainedRules implements PricingRule
{
    /** @param list<PricingRule> $rules */
    public function __construct(private readonly array $rules) {}

    public function apply(Price $price): Price
    {
        foreach ($this->rules as $rule) {
            $price = $rule->apply($price);
        }
        return $price;
    }
}
```

## Le décorateur

Un **décorateur** implémente l'interface **et** enveloppe un objet de la même interface : il ajoute un comportement
avant ou après l'appel. Par exemple, une remise plafonnée enveloppe n'importe quelle remise et limite son effet.

## Quand hériter quand même

Quand la sous-classe **est vraiment** un cas particulier de sa mère, partout où la mère est utilisée (le principe de
Liskov), et que la hiérarchie reste courte. Dans le doute, compose.
