package silice;

import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RecetteTest {
    @Test
    @DisplayName("Un essai sur la recette du matin ne change pas celle du soir")
    void essaiDuMatin() {
        Map<Categorie, Integer> base = new HashMap<>(Map.of(Categorie.PREMIUM, 3200, Categorie.STANDARD, 2600));
        Recette matin = new Recette("matin", base);
        Recette soir = new Recette("soir", base);
        Recette essai = matin.avecFrequence(Categorie.PREMIUM, 3300);
        assertEquals(3300, essai.frequenceMin(Categorie.PREMIUM));
        assertEquals(3200, matin.frequenceMin(Categorie.PREMIUM));
        assertEquals(3200, soir.frequenceMin(Categorie.PREMIUM));
    }

    @Test
    @DisplayName("Sans fréquence fixée, c'est celle de l'enum")
    void frequenceParDefaut() {
        Recette recette = new Recette("soir", Map.of(Categorie.ECO, 2000));
        assertEquals(2000, recette.frequenceMin(Categorie.ECO));
        assertEquals(2600, recette.frequenceMin(Categorie.STANDARD));
        assertEquals(1800, recette.sansFrequence(Categorie.ECO).frequenceMin(Categorie.ECO));
    }

    @Test
    @DisplayName("Un nom vide est refusé")
    void nomVide() {
        var e = assertThrows(IllegalArgumentException.class, () -> new Recette(" ", Map.of()));
        assertEquals("nom vide", e.getMessage());
    }
}
