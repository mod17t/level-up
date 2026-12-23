## Le pont avec l'étape 1

`Price` garantit maintenant qu'un prix est toujours valide. Mais les **remises**, elles, sont encore un `match` :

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

Le même `match` existe dans l'écran de vente, dans l'export comptable et dans l'API partenaires. Ajouter une remise
oblige à modifier les trois, et la dernière fois, l'un des trois a été oublié.

## Le contrat

Une **interface** déclare des méthodes sans les écrire :

```php
interface PricingRule
{
    public function apply(Price $price): Price;
}
```

Chaque remise devient une classe qui **implémente** ce contrat :

```php
final class NoDiscount implements PricingRule
{
    public function apply(Price $price): Price
    {
        return $price;
    }
}

final class StudentDiscount implements PricingRule
{
    public function apply(Price $price): Price
    {
        return $price->withDiscount(30);
    }
}
```

## Le polymorphisme

Le code qui calcule un prix reçoit **une** `PricingRule` et l'appelle, sans savoir laquelle :

```php
function finalPrice(Price $base, PricingRule $rule): Price
{
    return $rule->apply($base);
}
```

Ajouter une remise, c'est ajouter une classe. `finalPrice`, l'export et l'API ne changent plus. PHP vérifie que
chaque classe fournit bien `apply` avec la bonne signature : une classe incomplète ne se charge même pas.

## Paramétrer plutôt que multiplier

Si deux classes ne diffèrent que par un nombre (30 %, 15 %), une seule classe **paramétrée** suffit :

```php
final class PercentDiscount implements PricingRule
{
    public function __construct(private readonly int $percent) {}
    public function apply(Price $price): Price { return $price->withDiscount($this->percent); }
}
```

Le constructeur peut aussi vérifier son paramètre : une règle invalide ne doit pas exister plus qu'un prix invalide.

## Quand ne pas en mettre

Une interface coûte un fichier et une indirection. Elle vaut la peine quand il existe **plusieurs
implémentations**, ou quand on veut **remplacer une dépendance dans les tests** (une horloge, un envoi d'e-mail,
étape 6). Pour une classe unique qui ne changera pas, elle n'apporte rien.
