package silice;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PuceLimitesTest {
    @Test
    void egaliteApresNormalisation() {
        assertEquals(new Puce("W7-1", 3000, 900), new Puce("  w7-1", 3000, 900), "Deux puces identiques à la casse près sont égales.");
        assertEquals(new Puce("W7-1", 3000, 900).hashCode(), new Puce("w7-1 ", 3000, 900).hashCode(), "Deux puces égales ont le même hashCode.");
    }

    @Test
    void identifiantsVides() {
        var nul = assertThrows(IllegalArgumentException.class, () -> new Puce(null, 3000, 900), "Un identifiant null est refusé.");
        assertEquals("identifiant vide", nul.getMessage(), "Un identifiant null donne le message « identifiant vide ».");
        assertThrows(IllegalArgumentException.class, () -> new Puce("   ", 3000, 900), "Un identifiant fait d'espaces est refusé.");
    }

    @Test
    void consommationImpossible() {
        var e = assertThrows(IllegalArgumentException.class, () -> new Puce("W7-2", 3000, -3), "Une consommation négative est refusée.");
        assertEquals("consommation invalide : -3", e.getMessage(), "Le message nomme la consommation refusée.");
        assertThrows(IllegalArgumentException.class, () -> new Puce("W7-2", 3000, 0), "Une consommation nulle est refusée.");
    }

    @Test
    void ordreDesVerifications() {
        var e = assertThrows(IllegalArgumentException.class, () -> new Puce("W7-3", -1, -1), "Fréquence et consommation impossibles.");
        assertEquals("fréquence invalide : -1", e.getMessage(), "La fréquence est vérifiée avant la consommation.");
    }

    @Test
    void consommationExcessive() {
        assertEquals(Categorie.REBUT, new Puce("W7-4", 3600, 5001).categorie(), "Au-delà de 5000 mW, la puce est au rebut.");
        assertEquals(Categorie.PREMIUM, new Puce("W7-5", 3600, 5000).categorie(), "5000 mW pile est encore acceptable.");
    }

    @Test
    void efficaciteDecimale() {
        assertEquals(600.0, new Puce("W7-6", 3000, 5000).efficacite(), 1e-9, "3000 MHz pour 5000 mW : 600 MHz par watt.");
        assertEquals(2.0, new Puce("W7-7", 1, 500).efficacite(), 1e-9, "1 MHz pour 500 mW : 2 MHz par watt.");
    }
}
