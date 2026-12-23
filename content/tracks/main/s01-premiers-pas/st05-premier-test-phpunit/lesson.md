## Pourquoi c'est important

Un test, c'est une petite preuve exécutable : il dit ce que le code doit faire, et il le revérifie à chaque
modification. Sans tests, chaque changement est un pari. Mais un test n'a de valeur que s'il **échouerait** quand
le code est faux.

## Le plan d'un test : préparer, agir, vérifier

```php
use PHPUnit\Framework\TestCase;

final class TemperatureTest extends TestCase
{
    public function test_zero_celsius_vaut_32_fahrenheit(): void
    {
        $celsius = 0;                                  // Préparer

        $f = Temperature::toFahrenheit($celsius);      // Agir : un seul appel

        $this->assertSame(32.0, $f);                   // Vérifier
    }
}
```

- `assertSame(attendu, obtenu)` : l'**attendu** vient en premier.
- `assertSame` compare valeur **et type** (`===`) ; `assertEquals` est plus permissif (`'32'` passerait).
- Un test = **un comportement**, avec un nom qui le décrit (`test_zero_celsius_vaut_32_fahrenheit`).
- `assertTrue`, `assertCount(3, $liste)`, `$this->expectException(InvalidArgumentException::class)` complètent
  la boîte à outils.

## Des tests qui attrapent les bugs

Imagine les erreurs qu'un développeur pressé pourrait faire, et écris le test qui les attraperait :

- une **frontière** décalée (`>` au lieu de `>=`) : teste la valeur exacte de la frontière ;
- un **cas oublié** : teste chaque branche de la règle ;
- une **valeur spéciale** : 0, liste vide, un seul élément ;
- un **cumul** faux : teste plusieurs éléments, pas un seul.

Un **mutant** est une copie du code avec une petite erreur volontaire. Un bon jeu de tests fait échouer chaque
mutant : on dit qu'il le « tue ».

## Livrer un ticket complet

Pour un ticket entier, découpe : quelles données en entrée, quelle structure intermédiaire, quel résultat ? Écris
un test pour le cas le plus simple, fais-le passer, puis ajoute les cas un par un. C'est le cycle du **TDD** :
rouge (le test échoue), vert (il passe), propre (on nettoie).
