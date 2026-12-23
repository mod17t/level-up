package silice;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class SimplifierTest {
    private static final Regle TOUJOURS = new Regle.Constante(true);
    private static final Regle RAPIDE = new Regle.FrequenceMin(3000);
    private static final Regle SOBRE = new Regle.ConsommationMax(1500);

    @Test
    @DisplayName("Une condition seule reste telle quelle")
    void feuille() {
        assertEquals(RAPIDE, Regles.simplifier(RAPIDE));
    }

    @Test
    @DisplayName("Deux négations à la suite disparaissent")
    void doubleNegation() {
        assertEquals(RAPIDE, Regles.simplifier(new Regle.Non(new Regle.Non(RAPIDE))));
    }

    @Test
    @DisplayName("« toujours et … » devient l'autre côté")
    void etToujours() {
        assertEquals(RAPIDE, Regles.simplifier(new Regle.Et(TOUJOURS, RAPIDE)));
    }

    @Test
    @DisplayName("Les sous-règles sont simplifiées avant le nœud qui les contient")
    void enProfondeur() {
        Regle regle = new Regle.Ou(new Regle.Et(RAPIDE, TOUJOURS), new Regle.Non(new Regle.Non(SOBRE)));
        assertEquals(new Regle.Ou(RAPIDE, SOBRE), Regles.simplifier(regle));
    }
}
