package silice;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ToleranceTest {
    @Test
    @DisplayName("Une mesure égale à la cible est dans la tolérance")
    void mesureExacte() {
        assertTrue(Tolerance.dansTolerance(1000, 1000, 5));
    }

    @Test
    @DisplayName("La borne haute est comprise, juste au-delà est refusé")
    void borneHaute() {
        assertTrue(Tolerance.dansTolerance(1050, 1000, 5));
        assertFalse(Tolerance.dansTolerance(1051, 1000, 5));
    }

    @Test
    @DisplayName("La borne basse est comprise, juste en deçà est refusé")
    void borneBasse() {
        assertTrue(Tolerance.dansTolerance(950, 1000, 5));
        assertFalse(Tolerance.dansTolerance(949, 1000, 5));
    }

    @Test
    @DisplayName("Une mesure très en dessous de la cible est hors tolérance")
    void tresEnDessous() {
        assertFalse(Tolerance.dansTolerance(500, 1000, 5));
    }

    @Test
    @DisplayName("Une cible nulle ou négative est refusée")
    void cibleInvalide() {
        assertThrows(IllegalArgumentException.class, () -> Tolerance.dansTolerance(0, 0, 5));
        assertThrows(IllegalArgumentException.class, () -> Tolerance.dansTolerance(10, -100, 5));
    }

    @Test
    @DisplayName("Un pourcentage négatif est refusé, zéro est accepté")
    void pourcentage() {
        assertThrows(IllegalArgumentException.class, () -> Tolerance.dansTolerance(1000, 1000, -1));
        assertTrue(Tolerance.dansTolerance(1000, 1000, 0));
    }

    @Test
    @DisplayName("Toutes les mesures dans la tolérance : conforme")
    void conforme() {
        assertEquals("conforme", Tolerance.verdict(List.of(1000.0, 1050.0, 950.0), 1000, 5));
    }

    @Test
    @DisplayName("Une ou deux mesures hors tolérance : à recalibrer")
    void aRecalibrer() {
        assertEquals("à recalibrer", Tolerance.verdict(List.of(1000.0, 1100.0), 1000, 5));
        assertEquals("à recalibrer", Tolerance.verdict(List.of(1100.0, 900.0, 1000.0), 1000, 5));
    }

    @Test
    @DisplayName("Trois mesures hors tolérance : hors service")
    void horsService() {
        assertEquals("hors service", Tolerance.verdict(List.of(1100.0, 900.0, 1200.0), 1000, 5));
    }

    @Test
    @DisplayName("Une série vide est refusée")
    void serieVide() {
        assertThrows(IllegalArgumentException.class, () -> Tolerance.verdict(List.of(), 1000, 5));
    }
}
