package silice;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PlaquetteTest {
    @Test
    @DisplayName("Les puces sont gardées dans l'ordre d'ajout")
    void ordre() {
        var plaquette = new Plaquette("W12", 3);
        plaquette.ajouter(new Puce("W12-2", 3400, 1200));
        plaquette.ajouter(new Puce("W12-1", 2000, 900));
        assertEquals(List.of(new Puce("W12-2", 3400, 1200), new Puce("W12-1", 2000, 900)), plaquette.puces());
    }

    @Test
    @DisplayName("Une puce en double est refusée")
    void doublon() {
        var plaquette = new Plaquette("W12", 3);
        plaquette.ajouter(new Puce("W12-1", 3400, 1200));
        var e = assertThrows(IllegalArgumentException.class, () -> plaquette.ajouter(new Puce("w12-1", 2000, 900)));
        assertEquals("puce en double : W12-1", e.getMessage());
    }

    @Test
    @DisplayName("Une plaquette pleine refuse une nouvelle puce")
    void pleine() {
        var plaquette = new Plaquette("W13", 1);
        plaquette.ajouter(new Puce("W13-1", 3400, 1200));
        var e = assertThrows(IllegalStateException.class, () -> plaquette.ajouter(new Puce("W13-2", 3400, 1200)));
        assertEquals("plaquette pleine : W13", e.getMessage());
    }

    @Test
    @DisplayName("Nombre de puces par catégorie")
    void categories() {
        var plaquette = new Plaquette("W14", 5);
        plaquette.ajouter(new Puce("W14-1", 3400, 1200));
        plaquette.ajouter(new Puce("W14-2", 3300, 6000));
        plaquette.ajouter(new Puce("W14-3", 3250, 1100));
        assertEquals(2, plaquette.nombre(Categorie.PREMIUM));
        assertEquals(1, plaquette.nombre(Categorie.REBUT));
        assertEquals(0, plaquette.nombre(Categorie.ECO));
    }
}
