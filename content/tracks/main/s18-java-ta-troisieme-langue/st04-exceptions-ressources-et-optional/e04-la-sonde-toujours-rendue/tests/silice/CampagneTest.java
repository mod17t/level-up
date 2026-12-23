package silice;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CampagneTest {
    /** Un banc d'essai : la position « HS » n'a pas de sonde, « X » donne une mesure impossible. */
    static final class BancEssai implements Banc {
        final List<String> rendues = new ArrayList<>();
        int ouvertes;

        @Override
        public Sonde ouvrir(String position) throws IOException {
            if (position.equals("HS")) {
                throw new IOException("aucune sonde libre");
            }
            ouvertes++;
            return new Sonde() {
                @Override
                public int mesurer() {
                    if (position.equals("X")) {
                        throw new IllegalStateException("contact perdu");
                    }
                    return 3000 + position.length();
                }

                @Override
                public void close() {
                    rendues.add(position);
                }
            };
        }
    }

    @Test
    @DisplayName("Toutes les mesures réussissent")
    void reussite() {
        BancEssai banc = new BancEssai();
        Resultat r = Campagne.mesurer(banc, List.of("A1", "B12"));
        assertEquals(Map.of("A1", 3002, "B12", 3003), r.mesures());
        assertEquals(List.of(), r.echecs());
        assertEquals(List.of("A1", "B12"), banc.rendues);
    }

    @Test
    @DisplayName("Une mesure impossible est notée, et la sonde est rendue")
    void mesureImpossible() {
        BancEssai banc = new BancEssai();
        Resultat r = Campagne.mesurer(banc, List.of("X", "A1"));
        assertEquals(List.of("X : contact perdu"), r.echecs());
        assertEquals(Map.of("A1", 3002), r.mesures());
        assertEquals(List.of("X", "A1"), banc.rendues);
    }

    @Test
    @DisplayName("Aucune sonde libre : la campagne continue")
    void aucuneSonde() {
        BancEssai banc = new BancEssai();
        Resultat r = Campagne.mesurer(banc, List.of("HS", "A1"));
        assertEquals(List.of("HS : aucune sonde libre"), r.echecs());
        assertEquals(1, banc.ouvertes);
    }
}
