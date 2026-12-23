package silice;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CoordonneeTest {
    @Test
    @DisplayName("La carte des défauts retrouve une coordonnée")
    void carteDesDefauts() {
        Set<Coordonnee> defauts = new HashSet<>();
        defauts.add(new Coordonnee(3, 4));
        assertTrue(defauts.contains(new Coordonnee(3, 4)));
    }

    @Test
    @DisplayName("Affichage d'une coordonnée")
    void affichage() {
        assertEquals("(3, 4)", new Coordonnee(3, 4).toString());
    }

    @Test
    @DisplayName("Les quatre voisines d'une position intérieure")
    void voisinesInterieures() {
        assertEquals(List.of(new Coordonnee(2, 1), new Coordonnee(3, 2), new Coordonnee(2, 3), new Coordonnee(1, 2)), new Coordonnee(2, 2).voisines(5, 5));
    }
}
