package silice;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RendementLimitesTest {
    @Test
    void plusDeBonnesQueDePuces() {
        var e = assertThrows(IllegalArgumentException.class, () -> Rendement.pourcentage(5, 4), "Plus de bonnes puces que de puces est impossible.");
        assertEquals("bonnes hors limites : 5", e.getMessage(), "Le message nomme le nombre de bonnes puces refusé.");
    }

    @Test
    void bonnesNegatives() {
        assertThrows(IllegalArgumentException.class, () -> Rendement.pourcentage(-1, 4), "Un nombre de bonnes puces négatif est refusé.");
    }

    @Test
    void totalNegatifVerifieEnPremier() {
        var e = assertThrows(IllegalArgumentException.class, () -> Rendement.pourcentage(7, -4), "Un total négatif est refusé.");
        assertEquals("total invalide : -4", e.getMessage(), "Le total est vérifié avant le nombre de bonnes puces.");
    }

    @Test
    void bornesDuPourcentage() {
        assertEquals(0.0, Rendement.pourcentage(0, 5), 1e-9, "Aucune bonne puce : 0 %.");
        assertEquals(100.0, Rendement.pourcentage(5, 5), 1e-9, "Toutes les puces bonnes : 100 %.");
        assertEquals(12.5, Rendement.pourcentage(1, 8), 1e-9, "Une puce sur huit : 12,5 %.");
    }

    @Test
    void grosLotSansDebordement() {
        assertEquals(4_294_967_296L, Rendement.pucesProduites(65_536, 65_536), "Le produit dépasse la limite d'un int.");
    }

    @Test
    void seuilsDuVerdict() {
        assertEquals("correct", Rendement.verdict(94.9), "Juste sous 95 % : correct.");
        assertEquals("correct", Rendement.verdict(80.0), "80 % pile : correct.");
        assertEquals("à analyser", Rendement.verdict(79.9), "Sous 80 % : à analyser.");
    }
}
