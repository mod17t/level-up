package silice;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ProgrammeTest {
    @Test
    @DisplayName("L'essai de nuit ne change pas le programme partagé")
    void essaiDeNuit() {
        Programme partage = Programme.initial("endurance", new ArrayList<>(List.of(2800, 3000, 3200)));
        Programme nuit = partage.decaler(50, "essai de nuit");
        assertEquals(List.of(2850, 3050, 3250), nuit.paliers());
        assertEquals(List.of(2800, 3000, 3200), partage.paliers());
        assertEquals(List.of(), partage.historique());
    }

    @Test
    @DisplayName("L'historique garde les motifs, et version revient en arrière")
    void retourEnArriere() {
        Programme p = Programme.initial("endurance", List.of(2800, 3200))
            .ajouter(3000, "palier du milieu")
            .retirer(2800, "trop lent")
            .decaler(-100, "canicule");
        assertEquals(List.of(2900, 3100), p.paliers());
        assertEquals(List.of("palier du milieu", "trop lent", "canicule"), p.historique());
        assertEquals(List.of(2800, 3000, 3200), p.version(1).paliers());
        assertEquals(List.of("palier du milieu"), p.version(1).historique());
    }

    @Test
    @DisplayName("Un programme sans palier est refusé")
    void sansPalier() {
        var e = assertThrows(IllegalArgumentException.class, () -> Programme.initial("vide", List.of()));
        assertEquals("aucun palier", e.getMessage());
    }
}
