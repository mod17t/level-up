package silice;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CritereLimitesTest {
    private static final Critere EXPLOSE = puce -> {
        throw new IllegalStateException("critère interrogé");
    };

    @Test
    void bornesIncluses() {
        Puce pile = new Puce("W2-1", 3000, 1500);
        assertTrue(Critere.frequenceMin(3000).accepte(pile), "La fréquence minimale est incluse.");
        assertTrue(Critere.consommationMax(1500).accepte(pile), "La consommation maximale est incluse.");
        assertFalse(Critere.consommationMax(1499).accepte(pile), "Au-delà de la consommation maximale, la puce est refusée.");
    }

    @Test
    void evaluationParesseuse() {
        Puce lente = new Puce("W2-2", 2000, 900);
        assertFalse(Critere.frequenceMin(3000).et(EXPLOSE).accepte(lente), "et n'interroge pas le second critère quand le premier refuse.");
        assertTrue(Critere.frequenceMin(1000).ou(EXPLOSE).accepte(lente), "ou n'interroge pas le second critère quand le premier accepte.");
    }

    @Test
    void categorieRebut() {
        Puce gourmande = new Puce("W2-3", 3600, 6000);
        assertTrue(Critere.categorie(Categorie.REBUT).accepte(gourmande), "Une puce trop gourmande est dans la catégorie REBUT.");
        assertFalse(Critere.categorie(Categorie.PREMIUM).accepte(gourmande), "Une puce au rebut n'est pas PREMIUM, même rapide.");
    }

    @Test
    void combinaisonsImbriquees() {
        Critere vendable = Critere.categorie(Categorie.REBUT).non().et(Critere.frequenceMin(2600).ou(Critere.consommationMax(800)));
        List<Puce> puces = List.of(new Puce("W2-4", 2700, 3000), new Puce("W2-5", 1900, 700), new Puce("W2-6", 1900, 900), new Puce("W2-7", 3500, 5200));
        assertEquals(List.of(new Puce("W2-4", 2700, 3000), new Puce("W2-5", 1900, 700)), vendable.toutes(puces), "Les combinaisons imbriquées suivent la logique demandée.");
    }

    @Test
    void doubleNegation() {
        Puce p = new Puce("W2-8", 3000, 1000);
        assertTrue(Critere.frequenceMin(3000).non().non().accepte(p), "La négation de la négation revient au critère de départ.");
    }

    @Test
    void ordreConserve() {
        List<Puce> puces = List.of(new Puce("W2-9", 3300, 900), new Puce("W2-10", 2000, 900), new Puce("W2-11", 3100, 900));
        assertEquals(List.of(new Puce("W2-9", 3300, 900), new Puce("W2-11", 3100, 900)), Critere.frequenceMin(3000).toutes(puces), "toutes garde l'ordre reçu.");
    }
}
