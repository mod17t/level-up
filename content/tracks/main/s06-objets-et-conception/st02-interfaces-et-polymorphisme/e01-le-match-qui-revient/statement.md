## Exemple commenté : du match au contrat

**Avant** : la même décision, recopiée dans trois fichiers.

```php
function discounted(Price $price, string $type): Price
{
    return match ($type) {
        'aucune' => $price,
        'etudiant' => $price->withDiscount(30),
        'groupe' => $price->withDiscount(15),
    };
}
```

**Après** : un contrat, et une classe par cas.

```php
interface PricingRule
{
    public function apply(Price $price): Price;
}

final class NoDiscount implements PricingRule
{
    public function apply(Price $price): Price
    {
        return $price;
    }
}

final class PercentDiscount implements PricingRule
{
    public function __construct(private readonly int $percent) {}

    public function apply(Price $price): Price
    {
        return $price->withDiscount($this->percent);
    }
}

function finalPrice(Price $base, PricingRule $rule): Price
{
    return $rule->apply($base);
}
```

L'écran de vente, l'export et l'API reçoivent désormais une `PricingRule`. Lis les deux versions, puis explique
les choix de la seconde.
