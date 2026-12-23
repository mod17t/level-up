## Le pont avec l'étape 2

Chaque remise est maintenant une `PricingRule`. Le marketing veut les **cumuler** : tarif étudiant **et** remise du
dimanche, remise de groupe **plafonnée**. Le premier réflexe, l'héritage :

```php
class StudentPrice { /* -30 % */ }
class StudentSundayPrice extends StudentPrice { /* -30 %, puis -10 % */ }
class StudentSundayCappedPrice extends StudentSundayPrice { /* ... */ }
```

Avec 3 remises cumulables, il faut jusqu'à 7 classes, une par combinaison. Avec 4, jusqu'à 15. Et chaque
sous-classe dépend des détails de sa mère : changer l'une casse les autres.

## Composer

Chaque règle reste petite et indépendante. Une classe de plus les **assemble**, et implémente elle-même
`PricingRule` :

```php
$sunday = new ChainedRules(new PercentDiscount(30), new PercentDiscount(10));
$price = $sunday->apply($base);
```

Les combinaisons se construisent **à l'exécution**, à partir de la configuration de la campagne, sans écrire de
nouvelle classe.

### Les paramètres variadiques

`PricingRule ...$rules` accepte un nombre quelconque d'arguments, tous vérifiés par le type, et les range dans un
tableau :

```php
public function __construct(PricingRule ...$rules)
{
    $this->rules = $rules;   // list<PricingRule>
}

new ChainedRules();                                  // aucune règle : un tableau vide
new ChainedRules(new NoDiscount(), new FixedDiscount(200));
new ChainedRules(new PercentDiscount(10), 'oups');   // TypeError : 'oups' n'est pas une PricingRule
```

L'ordre compte : 10 % puis 5 € n'est pas 5 € puis 10 %.

## Le décorateur

Un **décorateur** implémente l'interface **et** enveloppe un objet de la même interface. Il délègue l'appel, puis
ajuste le résultat :

```php
final class Rounded implements PricingRule
{
    public function __construct(private readonly PricingRule $inner) {}

    public function apply(Price $price): Price
    {
        $result = $this->inner->apply($price);
        return Price::fromCents((int) (round($result->cents / 10) * 10));   // arrondi aux 10 centimes
    }
}

$rule = new Rounded(new PercentDiscount(33));
```

`Rounded` fonctionne avec **n'importe quelle** règle, y compris une chaîne. C'est la même idée que la composition :
on ajoute un comportement en enveloppant, pas en héritant.

## Quand hériter quand même

Quand la sous-classe **est vraiment** un cas particulier de sa mère, utilisable partout à sa place sans surprise (le
principe de substitution de Liskov, étape 5), et que la hiérarchie reste courte. Pour combiner des comportements,
compose.
