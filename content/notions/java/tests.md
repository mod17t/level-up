---
title: Tester en Java avec JUnit 5
level: 4
kind: procedural
minutes: 7
summary: "Écrire des tests JUnit 5 en partant de PHPUnit : @Test, assertEquals, assertThrows, @DisplayName, tests paramétrés avec @ParameterizedTest et @CsvSource, et la tolérance des nombres à virgule."
seeAlso: [tests.premier-test-phpunit, python.tests]
---
## De PHPUnit à JUnit 5

Ces tests visent une version de `Rendement.pourcentage` qui refuse un total nul en levant
`IllegalArgumentException("total nul")`. La version courte de la fiche « De PHP à Java » ne le fait pas :
`100.0 * 0 / 0` y donne `NaN`, sans erreur, et le second test échouerait.

```java
package silice;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RendementTest {
    @Test
    @DisplayName("Trois bonnes puces sur quatre : 75 %")
    void troisSurQuatre() {
        assertEquals(75.0, Rendement.pourcentage(3, 4), 1e-9);
    }

    @Test
    void totalNul() {
        var e = assertThrows(IllegalArgumentException.class, () -> Rendement.pourcentage(0, 0));
        assertEquals("total nul", e.getMessage());
    }
}
```

| PHPUnit | JUnit 5 |
|---|---|
| `final class XTest extends TestCase` | `class XTest`, sans héritage |
| `public function testX(): void` | une méthode annotée `@Test` |
| `$this->assertSame($attendu, $obtenu)` | `assertEquals(attendu, obtenu)` : l'attendu en **premier** |
| `$this->expectException(X::class)` | `assertThrows(X.class, () -> …)`, qui renvoie l'exception |
| `#[TestDox('…')]` | `@DisplayName("…")` |
| `#[DataProvider]` | `@ParameterizedTest` avec `@CsvSource` |

`assertEquals` sur deux `double` prend une **tolérance** en troisième argument ; `assertTrue`,
`assertFalse`, `assertNull` et `assertIterableEquals` complètent la liste. Le message facultatif vient en
dernier argument.

## Plusieurs cas d'un coup

```java
@ParameterizedTest
@CsvSource({ "3200, PREMIUM", "3199, STANDARD", "2600, STANDARD", "2599, ECO" })
void categorie(int frequence, Categorie attendue) {
    assertEquals(attendue, Categorie.pour(frequence));
}
```

Chaque ligne est un test à part. Les bons cas sont les **frontières** : la valeur pile sur le seuil et sa
voisine, là où un `>` à la place d'un `>=` se trahit.
