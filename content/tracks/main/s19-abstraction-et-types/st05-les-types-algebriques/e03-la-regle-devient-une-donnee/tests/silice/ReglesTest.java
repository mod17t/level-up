package silice;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ReglesTest {
    private static final Puce RAPIDE_SOBRE = new Puce("W1-1", 3400, 1200);
    private static final Puce RAPIDE_GOURMANDE = new Puce("W1-2", 3400, 2500);

    @Test
    @DisplayName("Au moins 3000 MHz et au plus 1500 mW")
    void et() {
        Regle regle = new Regle.Et(new Regle.FrequenceMin(3000), new Regle.ConsommationMax(1500));
        assertTrue(Regles.accepte(regle, RAPIDE_SOBRE));
        assertFalse(Regles.accepte(regle, RAPIDE_GOURMANDE));
    }

    @Test
    @DisplayName("Tout sauf la catégorie PREMIUM")
    void non() {
        Regle regle = new Regle.Non(new Regle.DansCategorie(Categorie.PREMIUM));
        assertFalse(Regles.accepte(regle, RAPIDE_SOBRE));
        assertTrue(Regles.accepte(regle, new Puce("W1-3", 2000, 900)));
    }

    @Test
    @DisplayName("La règle « … et … » écrite en français")
    void texteEt() {
        Regle regle = new Regle.Et(new Regle.FrequenceMin(3000), new Regle.ConsommationMax(1500));
        assertEquals("(fréquence ≥ 3000 et consommation ≤ 1500)", Regles.texte(regle));
    }

    @Test
    @DisplayName("Une négation écrite en français")
    void texteNon() {
        assertEquals("non (catégorie PREMIUM)", Regles.texte(new Regle.Non(new Regle.DansCategorie(Categorie.PREMIUM))));
    }
}
