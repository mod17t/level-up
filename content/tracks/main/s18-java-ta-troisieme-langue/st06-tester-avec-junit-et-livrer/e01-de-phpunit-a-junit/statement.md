## Exemple commenté : de PHPUnit à JUnit

Les tests PHPUnit de l'ancien calcul de rendement :

```php
final class YieldTest extends TestCase
{
    #[TestDox('Trois bonnes puces sur quatre : 75 %')]
    public function testThreeOutOfFour(): void
    {
        $this->assertSame(75.0, yieldPercent(3, 4));
    }

    public function testZeroTotal(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('total invalide : 0');
        yieldPercent(0, 0);
    }

    #[DataProvider('verdicts')]
    public function testVerdict(float $percent, string $expected): void
    {
        $this->assertSame($expected, verdict($percent));
    }
}
```

Leur traduction en JUnit 5 :

```java
class RendementTest {
    @Test
    @DisplayName("Trois bonnes puces sur quatre : 75 %")
    void troisSurQuatre() {
        assertEquals(75.0, Rendement.pourcentage(3, 4), 1e-9);
    }

    @Test
    void totalNul() {
        var e = assertThrows(IllegalArgumentException.class, () -> Rendement.pourcentage(0, 0));
        assertEquals("total invalide : 0", e.getMessage());
    }

    @ParameterizedTest
    @CsvSource({ "95.0, excellent", "94.9, correct", "80.0, correct", "79.9, à analyser" })
    void verdict(double pourcentage, String attendu) {
        assertEquals(attendu, Rendement.verdict(pourcentage));
    }
}
```

Ce qui a changé :

1. La classe n'hérite de rien ; chaque test est une méthode annotée `@Test`, sans préfixe `test`.
2. `assertSame` sur un `float` devient `assertEquals` avec une **tolérance**.
3. `expectException` puis l'appel deviennent `assertThrows`, qui reçoit l'appel dans une lambda et renvoie
   l'exception : on vérifie ensuite son message.
4. Le fournisseur de données devient `@CsvSource` : une ligne par cas, convertie dans le type des paramètres.
