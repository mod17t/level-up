package silice;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ListesTest {
    @Test
    @DisplayName("transformer applique la fonction à chaque mesure")
    void transformer() {
        assertEquals(List.of("3000 MHz", "3380 MHz"), Listes.transformer(List.of(3000, 3380), mhz -> mhz + " MHz"));
    }

    @Test
    @DisplayName("filtrer garde les mesures qui passent le test")
    void filtrer() {
        assertEquals(List.of(3200, 3400), Listes.filtrer(List.of(3200, 2100, 3400), mhz -> mhz >= 3000));
    }

    @Test
    @DisplayName("reduire absorbe les éléments du premier au dernier")
    void reduire() {
        assertEquals(3000, Listes.reduire(List.of(900, 1400, 700), 0, (total, mw) -> total + mw));
        assertEquals("départ-A-B", Listes.reduire(List.of("A", "B"), "départ", (texte, x) -> texte + "-" + x));
    }

    @Test
    @DisplayName("tous et produit")
    void tousEtProduit() {
        assertTrue(Listes.tous(List.of(3200, 3400), mhz -> mhz >= 3000));
        assertFalse(Listes.tous(List.of(3200, 2100), mhz -> mhz >= 3000));
        assertEquals(3.0, Listes.produit(List.of(2.0, 1.5)), 1e-9);
    }
}
