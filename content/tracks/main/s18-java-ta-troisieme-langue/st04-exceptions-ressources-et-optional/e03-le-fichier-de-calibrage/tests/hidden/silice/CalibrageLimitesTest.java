package silice;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CalibrageLimitesTest {
    @Test
    void lignesIgnorees() throws CalibrageInvalideException {
        Calibrage c = Calibrage.lire(List.of("", "   ", "   # commentaire indenté", "marge=12"));
        assertEquals(Optional.of(12), c.valeur("marge"), "Lignes vides et commentaires indentés sont ignorés.");
    }

    @Test
    void numeroDeLigneCompteTout() {
        var e = assertThrows(CalibrageInvalideException.class, () -> Calibrage.lire(List.of("# a", "", "seuil = 3000", "", "  = 12")), "Une clé vide est refusée.");
        assertEquals("ligne 5 : clé vide", e.getMessage(), "Les commentaires et lignes vides comptent dans la numérotation.");
    }

    @Test
    void cleEnDouble() {
        var e = assertThrows(CalibrageInvalideException.class, () -> Calibrage.lire(List.of("seuil = 3000", "seuil=3100")), "Une clé en double est refusée.");
        assertEquals("ligne 2 : clé en double : seuil", e.getMessage(), "Le message nomme la clé en double.");
    }

    @Test
    void valeurNonEntiere() {
        var e = assertThrows(CalibrageInvalideException.class, () -> Calibrage.lire(List.of("marge = 1.5")), "Une valeur décimale est refusée.");
        assertEquals("ligne 1 : valeur non entière pour marge", e.getMessage(), "Le message nomme la clé fautive.");
        var vide = assertThrows(CalibrageInvalideException.class, () -> Calibrage.lire(List.of("marge =")), "Une valeur vide est refusée.");
        assertEquals("ligne 1 : valeur non entière pour marge", vide.getMessage(), "Une valeur vide n'est pas un entier.");
    }

    @Test
    void premierEgalSeulement() {
        var e = assertThrows(CalibrageInvalideException.class, () -> Calibrage.lire(List.of("seuil = 3=4")), "Seul le premier = sépare la clé de la valeur.");
        assertEquals("ligne 1 : valeur non entière pour seuil", e.getMessage(), "La valeur est tout ce qui suit le premier =.");
    }

    @Test
    void ordreDesVerifications() {
        var e = assertThrows(CalibrageInvalideException.class, () -> Calibrage.lire(List.of("seuil = 3000", "seuil = abc")), "Une clé en double à la valeur invalide.");
        assertEquals("ligne 2 : clé en double : seuil", e.getMessage(), "Le doublon est vérifié avant la valeur.");
    }

    @Test
    void valeursNegatives() throws CalibrageInvalideException {
        Calibrage c = Calibrage.lire(List.of("correction = -15"));
        assertEquals(-15, c.valeurOu("correction", 0), "Une valeur négative est un entier valide.");
    }

    @Test
    void jamaisNull() throws CalibrageInvalideException {
        assertNotNull(Calibrage.lire(List.of()).valeur("absente"), "valeur ne renvoie jamais null.");
    }
}
