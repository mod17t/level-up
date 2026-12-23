package silice;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RendementTest {
    @Test
    @DisplayName("Trois bonnes puces sur quatre : 75 %")
    void troisSurQuatre() {
        assertEquals(75.0, Rendement.pourcentage(3, 4), 1e-9);
    }

    @Test
    @DisplayName("Deux bonnes puces sur trois : 66,7 %, arrondi au dixième")
    void deuxSurTrois() {
        assertEquals(66.7, Rendement.pourcentage(2, 3), 1e-9);
    }

    @Test
    @DisplayName("Un total nul est refusé")
    void totalNul() {
        var e = assertThrows(IllegalArgumentException.class, () -> Rendement.pourcentage(0, 0));
        assertEquals("total invalide : 0", e.getMessage());
    }

    @Test
    @DisplayName("Un million de plaquettes de 3000 puces")
    void grandLot() {
        assertEquals(3_000_000_000L, Rendement.pucesProduites(1_000_000, 3000));
    }

    @Test
    @DisplayName("95 % est un rendement excellent")
    void excellent() {
        assertEquals("excellent", Rendement.verdict(95.0));
    }
}
