## Le pont avec PHPUnit et unittest

Tu as écrit des tests PHPUnit (saisons 1 et 5) et unittest (saison 13). JUnit 5 est le même outil sous un autre
nom : une classe de test, une méthode par règle, des assertions.

```java
package silice;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class EchantillonTest {
    @Test
    @DisplayName("La moyenne de trois mesures")
    void moyenne() {
        assertEquals(3100.0, Echantillon.moyenne(List.of(3000, 3100, 3200)), 1e-9);
    }

    @Test
    @DisplayName("Un échantillon vide est refusé")
    void vide() {
        var e = assertThrows(IllegalArgumentException.class, () -> Echantillon.moyenne(List.of()));
        assertEquals("échantillon vide", e.getMessage());
    }
}
```

| PHPUnit | JUnit 5 |
|---|---|
| `final class XTest extends TestCase` | `class XTest`, sans héritage ni `public` |
| `public function testX(): void` | `@Test void x()` |
| `$this->assertSame($attendu, $obtenu)` | `assertEquals(attendu, obtenu)`, l'attendu d'abord |
| `$this->expectException(X::class)` | `var e = assertThrows(X.class, () -> …)` |
| `#[TestDox('…')]` | `@DisplayName("…")` |
| `#[DataProvider('cas')]` | `@ParameterizedTest` et `@CsvSource` |

## Les nombres à virgule

`0.1 + 0.2` vaut `0.30000000000000004` : un `double` ne représente pas exactement la plupart des décimaux.
`assertEquals(attendu, obtenu, tolerance)` compare à la tolérance près ; `1e-9` convient pour des valeurs de
l'ordre de l'unité ou du millier. Ne compare jamais deux `double` avec `==` dans un test.

## Plusieurs cas d'un coup

```java
@ParameterizedTest
@CsvSource({
    "3200, PREMIUM",
    "3199, STANDARD",
    "2600, STANDARD",
    "2599, ECO",
})
void categorie(int frequence, Categorie attendue) {
    assertEquals(attendue, Categorie.pour(frequence));
}
```

Chaque ligne devient un test à part, et JUnit convertit le texte dans le type des paramètres (ici un `int` et
un enum). Il faut importer `org.junit.jupiter.params.ParameterizedTest` et
`org.junit.jupiter.params.provider.CsvSource`.

## Ce qu'un bon test vise

Un test utile est celui qui **échouerait** si le code avait un bogue précis. Les bogues se cachent aux
frontières : un `<` à la place d'un `<=`, une valeur absolue oubliée, un seuil décalé d'une unité, une liste
vide. Pour chaque règle, teste pile sur la borne, juste au-delà et juste en deçà, et calcule les valeurs
attendues **à la main** à partir de la spécification, pas en relançant le code.
