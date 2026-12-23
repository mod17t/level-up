package silice;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class TrisTest {
    private static final List<Puce> LOT = List.of(
        new Puce("W1-3", 3200, 1600),
        new Puce("W1-1", 3400, 1700),
        new Puce("W1-2", 3200, 1500));

    @Test
    @DisplayName("Fréquence décroissante, puis identifiant")
    void frequencePuisId() {
        List<String> ids = Tris.trier(LOT, List.of("frequence desc", "id")).stream().map(Puce::id).toList();
        assertEquals(List.of("W1-1", "W1-2", "W1-3"), ids);
    }

    @Test
    @DisplayName("Consommation croissante")
    void consommation() {
        List<String> ids = Tris.trier(LOT, List.of("consommation asc")).stream().map(Puce::id).toList();
        assertEquals(List.of("W1-2", "W1-3", "W1-1"), ids);
    }

    @Test
    @DisplayName("Une clé inconnue est refusée")
    void cleInconnue() {
        var e = assertThrows(IllegalArgumentException.class, () -> Tris.comparateur(List.of("vitesse")));
        assertEquals("clé de tri inconnue : vitesse", e.getMessage());
    }
}
