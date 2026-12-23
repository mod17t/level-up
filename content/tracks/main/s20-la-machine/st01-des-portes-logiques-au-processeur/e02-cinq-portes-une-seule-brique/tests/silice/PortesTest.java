package silice;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PortesTest {
    /** Une colonne de table de vérité, écrite avec des 0 et des 1, pour les entrées 00, 01, 10 et 11. */
    private static String colonne(java.util.function.BinaryOperator<Boolean> porte) {
        StringBuilder texte = new StringBuilder();
        for (boolean a : new boolean[] {false, true}) {
            for (boolean b : new boolean[] {false, true}) {
                texte.append(porte.apply(a, b) ? '1' : '0');
            }
        }
        return texte.toString();
    }

    @Test
    @DisplayName("Table de non")
    void non() {
        assertTrue(Portes.non(false), "non(false)");
        assertFalse(Portes.non(true), "non(true)");
    }

    @Test
    @DisplayName("Table de et")
    void et() {
        assertEquals("0001", colonne(Portes::et), "colonne de et pour les entrées 00, 01, 10, 11");
    }

    @Test
    @DisplayName("Table de ou")
    void ou() {
        assertEquals("0111", colonne(Portes::ou), "colonne de ou pour les entrées 00, 01, 10, 11");
    }

    @Test
    @DisplayName("Table de ouExclusif")
    void ouExclusif() {
        assertEquals("0110", colonne(Portes::ouExclusif), "colonne de ouExclusif pour les entrées 00, 01, 10, 11");
    }

    @Test
    @DisplayName("selecteur recopie a, puis b")
    void selecteur() {
        assertTrue(Portes.selecteur(false, true, false), "choix = false, a = true, b = false");
        assertTrue(Portes.selecteur(true, false, true), "choix = true, a = false, b = true");
    }

    @Test
    @DisplayName("et et ou ne sont faites que de portes NON-ET")
    void cablageSimple() {
        assertEquals(Cablage.CORRECT, Cablage.controler(2, e -> Portes.et(e[0], e[1])), "Câblage de et");
        assertEquals(Cablage.CORRECT, Cablage.controler(2, e -> Portes.ou(e[0], e[1])), "Câblage de ou");
    }
}
