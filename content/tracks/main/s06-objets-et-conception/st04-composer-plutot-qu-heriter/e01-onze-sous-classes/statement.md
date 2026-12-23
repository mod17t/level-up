## Exemple commenté : de onze sous-classes à quatre objets

**Avant** : une classe par combinaison de remises (en voici 3 sur 11).

```php
class StudentPrice
{
    public function apply(Price $p): Price { return $p->withDiscount(30); }
}

class StudentSundayPrice extends StudentPrice
{
    public function apply(Price $p): Price { return parent::apply($p)->withDiscount(10); }
}

class StudentSundayCappedPrice extends StudentSundayPrice
{
    public function apply(Price $p): Price
    {
        $after = parent::apply($p);
        return $p->cents - $after->cents > 600 ? Price::fromCents($p->cents - 600) : $after;
    }
}
```

**Après** : chaque idée est un objet, et les campagnes sont des assemblages.

```php
$studentSunday = new ChainedRules(new PercentDiscount(30), new PercentDiscount(10));
$campaign = new Capped($studentSunday, 600);   // jamais plus de 6 € de remise

$price = $campaign->apply(Price::fromCents(2500));
```

`ChainedRules` applique ses règles dans l'ordre ; `Capped` enveloppe une règle et limite la remise qu'elle produit.
Les deux implémentent `PricingRule`.
