package gym;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class GrappesTest {
    @Test
    void exemple() {
        Grappes g = new Grappes(5);
        g.relier(0, 1);
        g.relier(3, 4);
        assertFalse(g.ensemble(0, 4));
        g.relier(1, 4);
        assertTrue(g.ensemble(0, 3));
        assertEquals(2, g.nombre());
        assertEquals(4, g.taille(3));
        assertEquals(1, g.taille(2));
    }

    @Test
    void depart() {
        Grappes g = new Grappes(3);
        assertEquals(3, g.nombre(), "Chaque serveur est seul au départ.");
        assertTrue(g.ensemble(1, 1), "Un serveur est dans sa propre grappe.");
    }
}
