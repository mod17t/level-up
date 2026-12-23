package silice;

import java.util.Random;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ReglesTest {
    private static final long GRAINE = 2026;
    private static final int ESSAIS = 2000;

    /** Une feuille tirée au hasard. */
    private static Regle feuille(Random hasard) {
        // À FAIRE : les quatre genres de feuilles, avec peu de seuils différents
        return new Regle.FrequenceMin(3000);
    }

    /** Une règle tirée au hasard, d'au plus « profondeur » étages sous sa racine. */
    private static Regle regle(Random hasard, int profondeur) {
        // À FAIRE : une feuille, une négation, un « et » ou un « ou »
        return feuille(hasard);
    }

    /** Une puce tirée au hasard. */
    private static Puce puce(Random hasard) {
        // À FAIRE : des mesures pile sur les seuils des règles, et juste à côté
        return new Puce("P-1", 3000, 1500);
    }

    @Test
    @DisplayName("La règle simplifiée accepte les mêmes puces que l'originale")
    void memeSens() {
        Random hasard = new Random(GRAINE);
        for (int essai = 0; essai < ESSAIS; essai++) {
            Regle regle = regle(hasard, 4);
            Regle simple = Regles.simplifier(regle);
            Puce puce = puce(hasard);
            assertEquals(Regles.accepte(regle, puce), Regles.accepte(simple, puce), "graine " + GRAINE + ", essai " + essai + ", règle " + regle + ", puce " + puce);
        }
    }

    // Ajoute les autres propriétés promises par le commentaire de simplifier.
}
