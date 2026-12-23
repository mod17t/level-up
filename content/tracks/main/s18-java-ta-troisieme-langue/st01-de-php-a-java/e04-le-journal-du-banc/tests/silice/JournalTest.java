package silice;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class JournalTest {
    @Test
    @DisplayName("Un passage de quatre lignes")
    void exemple() {
        String resume = Journal.resumer(List.of("W12-0342;OK;3125", "W12-0343;KO;2210", "W12-0344;OK;3100", "W12-0345;OK"));
        assertEquals("lignes : 4, bonnes : 2, rejetées : 1, invalides : 1, fréquence moyenne des bonnes : 3112.5 MHz", resume);
    }

    @Test
    @DisplayName("Un passage vide")
    void vide() {
        assertEquals("lignes : 0, bonnes : 0, rejetées : 0, invalides : 0, fréquence moyenne des bonnes : aucune", Journal.resumer(List.of()));
    }

    @Test
    @DisplayName("Une fréquence qui n'est pas un entier rend la ligne invalide")
    void frequenceInvalide() {
        String resume = Journal.resumer(List.of("W12-0350;OK;3k1", "W12-0351;KO;2900"));
        assertEquals("lignes : 2, bonnes : 0, rejetées : 1, invalides : 1, fréquence moyenne des bonnes : aucune", resume);
    }
}
