package silice;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RapportDeLotTest {
    private static final List<Puce> LOT = List.of(
        new Puce("W2-7", 3400, 1700),
        new Puce("W1-3", 2700, 900),
        new Puce("W1-1", 3200, 1600),
        new Puce("W2-2", 2900, 1450));

    @Test
    @DisplayName("Fréquence moyenne par catégorie")
    void moyennes() {
        assertEquals(Map.of(Categorie.PREMIUM, 3300.0, Categorie.STANDARD, 2800.0), RapportDeLot.moyenneParCategorie(LOT));
    }

    @Test
    @DisplayName("Identifiants des puces PREMIUM, triés")
    void premium() {
        assertEquals("W1-1, W2-7", RapportDeLot.identifiantsPremium(LOT));
    }

    @Test
    @DisplayName("La puce la plus efficace")
    void efficace() {
        assertEquals(Optional.of(new Puce("W1-3", 2700, 900)), RapportDeLot.plusEfficace(LOT));
    }

    @Test
    @DisplayName("Nombre de puces par plaquette")
    void plaquettes() {
        assertEquals(Map.of("W1", 2L, "W2", 2L), RapportDeLot.parPlaquette(LOT));
    }
}
