package silice;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ReducteurTest {
    @Test
    @DisplayName("Un seul élément coupable : il reste seul")
    void unCoupable() {
        assertEquals(List.of(3200), Reducteur.reduire(List.of(2600, 1800, 3200, 900), l -> l.contains(3200)));
    }

    @Test
    @DisplayName("Deux éléments coupables ensemble : ils restent tous les deux, dans l'ordre")
    void deuxCoupables() {
        assertEquals(List.of("W1", "W4"), Reducteur.reduire(List.of("W1", "W2", "W3", "W4", "W5"), l -> l.contains("W4") && l.contains("W1")));
    }

    @Test
    @DisplayName("Une liste qui n'échoue pas est refusée")
    void pasDEchec() {
        assertThrows(IllegalArgumentException.class, () -> Reducteur.reduire(List.of(1, 2, 3), l -> l.contains(9)));
    }
}
