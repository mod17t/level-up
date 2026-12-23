## Pourquoi c'est important

Un code qu'on ne comprend pas en le lisant est un code qu'on a peur de modifier. Le **refactoring** le rend lisible
sans changer ce qu'il fait. C'est ce qui permet ensuite de corriger un bug ou d'ajouter une règle en confiance.

## Définition

Un refactoring change la **structure** du code, jamais son **comportement** (Martin Fowler). Corriger un bug n'est
pas un refactoring : c'est un autre changement, idéalement dans un autre commit, avec son propre test.

## Extraire une méthode

Le geste le plus rentable. Un bloc précédé d'un commentaire qui dit *ce qu'il fait* devient une méthode dont le nom
remplace le commentaire.

```php
// Avant
// prix des places
$seats = 0.0;
foreach ($tickets as $t) { $seats += $t['price'] * (1 - $t['discount']); }

// Après
$seats = self::seatsPrice($tickets);

private static function seatsPrice(array $tickets): float
{
    $seats = 0.0;
    foreach ($tickets as $t) { $seats += $t['price'] * (1 - $t['discount']); }
    return $seats;
}
```

1. Crée la méthode avec un nom qui dit **ce qu'elle calcule**.
2. **Copie** le bloc dedans ; ses variables d'entrée deviennent des paramètres, son résultat le `return`.
3. Remplace le bloc par l'appel.
4. Relance les tests.

## Les autres gestes

- **Renommer** : `$d` devient `$diff`, `calc()` devient `insuranceCost()`.
- **Clauses de garde** : sortir tôt des cas particuliers (`if ($liters <= 0) { continue; }`) plutôt qu'imbriquer
  des `if`.
- **Introduire une variable** : nommer une étape d'une longue expression.

## La discipline des petits pas

Un pas, les tests, un pas, les tests. Si un test échoue, **annule le dernier pas** au lieu de chercher longtemps :
l'erreur est forcément dedans. Les conditions et les arrondis suivent le code qu'on déplace : ne les « améliore »
pas en passant.
