package silice;

import java.util.List;
import java.util.NoSuchElementException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class HistoriqueTest {
    @Test
    @DisplayName("Un historique plein oublie le plus ancien")
    void oubli() {
        Historique<Integer> h = new Historique<>(3);
        for (int mesure : new int[] {3100, 3150, 3120, 3180}) {
            h.ajouter(mesure);
        }
        assertEquals(List.of(3150, 3120, 3180), h.elements());
        assertEquals(3180, h.plusRecent());
    }

    @Test
    @DisplayName("Un historique de chaînes")
    void chaines() {
        Historique<String> h = new Historique<>(2);
        h.ajouter("OK");
        assertEquals(1, h.taille());
        assertEquals(List.of("OK"), h.elements());
    }

    @Test
    @DisplayName("Le maximum d'une liste comparable")
    void maximum() {
        assertEquals(3180, Historique.maximum(List.of(3100, 3180, 3120)));
        assertEquals("W9", Historique.maximum(List.of("W1", "W9", "W10")));
    }

    @Test
    @DisplayName("Aucun élément récent dans un historique vide")
    void vide() {
        assertThrows(NoSuchElementException.class, () -> new Historique<String>(2).plusRecent());
    }
}
