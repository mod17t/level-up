## Exemple commenté : de la classe PHP au record

La classe PHP qui représentait une mesure du banc :

```php
final class Measure
{
    public function __construct(
        public readonly string $chip,
        public readonly int $frequency,
    ) {
        if ($frequency <= 0) {
            throw new InvalidArgumentException("fréquence invalide : $frequency");
        }
    }
}
```

Sa traduction en Java, avec un record :

```java
package silice;

public record Mesure(String puce, int frequence) {
    public Mesure {
        if (frequence <= 0) {
            throw new IllegalArgumentException("fréquence invalide : " + frequence);
        }
        puce = puce.trim();
    }
}
```

Ce qui a changé :

1. Les propriétés promues `public readonly` deviennent les **composants** du record, entre parenthèses.
2. Le constructeur devient **compact** : pas de liste de paramètres, il reprend ceux du record. Il valide,
   et peut réaffecter un paramètre (`puce = puce.trim()`) avant que Java ne remplisse les champs.
3. `InvalidArgumentException` devient `IllegalArgumentException`, son équivalent en Java.
4. On lit les valeurs avec des accesseurs : `m.puce()`, `m.frequence()`. Il n'y a ni setter ni champ public.
5. Java écrit aussi `equals` et `hashCode` (par composants) et `toString` : `Mesure[puce=W12, frequence=3000]`.
