## Pourquoi c'est important

Pour corriger ou améliorer un code sans tests, il faut d'abord un **filet de sécurité** : des tests qui préviennent
dès qu'un comportement change. Mais on ne connaît pas toujours la « bonne » règle, et le code contient peut-être des
bugs dont d'autres dépendent. La solution : tester ce que le code **fait**, pas ce qu'il devrait faire.

## Le test de caractérisation

```php
final class LegacyDiscountTest extends TestCase
{
    public function test_un_panier_de_100_euros_tout_rond_n_a_pas_de_remise(): void
    {
        // Valeur obtenue en exécutant le code, pas déduite d'une spécification.
        $this->assertSame(100.0, LegacyDiscount::apply(100.0));
    }
}
```

La recette de Michael Feathers :

1. appeler le code avec une entrée choisie ;
2. écrire une assertion volontairement fausse (`assertSame(0.0, …)`) et lancer le test ;
3. recopier la valeur réelle que donne le message d'échec ;
4. nommer le test d'après le comportement observé, **surtout s'il est surprenant**.

Un comportement qui paraît être un bug reste figé tel quel : le nom du test le signale, un ticket le portera, et le
test changera **volontairement** le jour de la correction.

## Choisir les entrées

Lis le code et liste ses **conditions** : chaque `if`, chaque seuil, chaque comparaison. Pour chacune :

- une entrée de chaque côté, et la valeur **exacte** du seuil (`> 1000` : teste 1 000 et 1 250) ;
- les comparaisons de chaînes : `===` est sensible à la casse, `'Promo'` n'est pas `'promo'` ;
- les arrondis : `0.1 + 0.2` vaut `0.30000000000000004` en virgule flottante ; seul un `round` donne `0.3` ;
- les cas vides : aucune ligne, zéro.

## Les mutants disent si c'est suffisant

Un **mutant** est une copie du code avec un petit changement (un `>` devenu `>=`, un arrondi retiré). Chaque
mutant doit faire échouer au moins un de tes tests. Un mutant qui survit, c'est un changement de comportement que
ton filet laisserait passer.
