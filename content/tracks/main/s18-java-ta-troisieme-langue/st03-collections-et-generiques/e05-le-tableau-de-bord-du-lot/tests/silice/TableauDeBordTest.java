package silice;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class TableauDeBordTest {
    private static final List<Puce> LOT = List.of(
        new Puce("W1-4", 3300, 1400),
        new Puce("W1-2", 2700, 1100),
        new Puce("W1-9", 3500, 1600),
        new Puce("W1-1", 3300, 1300));

    @Test
    @DisplayName("Nombre de puces par catégorie, catégories vides comprises")
    void parCategorie() {
        assertEquals(Map.of(Categorie.PREMIUM, 3, Categorie.STANDARD, 1, Categorie.ECO, 0, Categorie.REBUT, 0), TableauDeBord.parCategorie(LOT));
    }

    @Test
    @DisplayName("Les deux plus rapides")
    void deuxPlusRapides() {
        assertEquals(List.of(new Puce("W1-9", 3500, 1600), new Puce("W1-1", 3300, 1300)), TableauDeBord.plusRapides(LOT, 2));
    }

    @Test
    @DisplayName("Consommation totale du lot")
    void consommation() {
        assertEquals(5400L, TableauDeBord.consommationTotale(LOT));
    }
}
