package silice;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PuceTest {
    @Test
    @DisplayName("Une puce rapide et sobre est PREMIUM")
    void premium() {
        assertEquals(Categorie.PREMIUM, new Puce("W12-0342", 3400, 1200).categorie());
    }

    @Test
    @DisplayName("L'identifiant est normalisé")
    void normalisation() {
        assertEquals("W12-0342", new Puce(" w12-0342 ", 3000, 900).id());
    }

    @Test
    @DisplayName("Une fréquence nulle est refusée")
    void frequenceNulle() {
        var e = assertThrows(IllegalArgumentException.class, () -> new Puce("W12-0343", 0, 900));
        assertEquals("fréquence invalide : 0", e.getMessage());
    }

    @Test
    @DisplayName("3000 MHz pour 1500 mW : 2000 MHz par watt")
    void efficacite() {
        assertEquals(2000.0, new Puce("W12-0344", 3000, 1500).efficacite(), 1e-9);
    }
}
