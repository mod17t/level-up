package silice;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CritereTest {
    private static final Puce RAPIDE_SOBRE = new Puce("W1-1", 3400, 1200);
    private static final Puce RAPIDE_GOURMANDE = new Puce("W1-2", 3400, 2500);
    private static final Puce LENTE_SOBRE = new Puce("W1-3", 2000, 900);

    @Test
    @DisplayName("Fréquence minimale et consommation maximale combinées")
    void et() {
        Critere critere = Critere.frequenceMin(3000).et(Critere.consommationMax(1500));
        assertTrue(critere.accepte(RAPIDE_SOBRE));
        assertFalse(critere.accepte(RAPIDE_GOURMANDE));
        assertFalse(critere.accepte(LENTE_SOBRE));
    }

    @Test
    @DisplayName("L'un ou l'autre")
    void ou() {
        Critere critere = Critere.consommationMax(1000).ou(Critere.categorie(Categorie.PREMIUM));
        assertEquals(List.of(RAPIDE_SOBRE, RAPIDE_GOURMANDE, LENTE_SOBRE), critere.toutes(List.of(RAPIDE_SOBRE, RAPIDE_GOURMANDE, LENTE_SOBRE)));
    }

    @Test
    @DisplayName("La négation d'un critère")
    void non() {
        assertEquals(List.of(LENTE_SOBRE), Critere.frequenceMin(3000).non().toutes(List.of(RAPIDE_SOBRE, LENTE_SOBRE)));
    }
}
