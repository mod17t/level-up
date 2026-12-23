package silice;

import java.util.List;
import java.util.function.Function;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class EtalonnageTest {
    private static final Function<Double, Double> PLUS_DIX = x -> x + 10;
    private static final Function<Double, Double> DOUBLE = x -> 2 * x;

    @Test
    @DisplayName("Une formule dont le premier nombre est fixé")
    void fixer() {
        Function<Double, Double> derive = Etalonnage.fixer((perte, mesure) -> mesure - perte, 25);
        assertEquals(2975.0, derive.apply(3000.0), 1e-9);
    }

    @Test
    @DisplayName("Une correction conditionnelle")
    void si() {
        Function<Double, Double> correction = Etalonnage.si(x -> x > 100, PLUS_DIX);
        assertEquals(210.0, correction.apply(200.0), 1e-9);
        assertEquals(50.0, correction.apply(50.0), 1e-9);
    }

    @Test
    @DisplayName("Les corrections s'enchaînent dans l'ordre de la liste")
    void enchainer() {
        assertEquals(26.0, Etalonnage.enchainer(List.of(PLUS_DIX, DOUBLE)).apply(3.0), 1e-9);
        assertEquals(16.0, Etalonnage.enchainer(List.of(DOUBLE, PLUS_DIX)).apply(3.0), 1e-9);
    }

    @Test
    @DisplayName("Répéter une correction, et suivre ses étapes")
    void repeterEtEtapes() {
        assertEquals(24.0, Etalonnage.repeter(3, DOUBLE).apply(3.0), 1e-9);
        assertEquals(List.of(3.0, 13.0, 26.0), Etalonnage.etapes(List.of(PLUS_DIX, DOUBLE), 3.0));
    }
}
