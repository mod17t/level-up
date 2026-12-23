package silice;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CampagneLimitesTest {
    static final class BancPiege implements Banc {
        final List<String> rendues = new ArrayList<>();
        final List<String> ouvertes = new ArrayList<>();

        @Override
        public Sonde ouvrir(String position) throws IOException {
            if (position.startsWith("HS")) {
                throw new IOException("sonde " + position + " en maintenance");
            }
            ouvertes.add(position);
            return new Sonde() {
                @Override
                public int mesurer() {
                    if (position.equals("BOGUE")) {
                        throw new UnsupportedOperationException("bogue du pilote");
                    }
                    if (position.startsWith("X")) {
                        throw new IllegalStateException("mesure hors plage");
                    }
                    return position.length();
                }

                @Override
                public void close() {
                    rendues.add(position);
                }
            };
        }
    }

    @Test
    void ordreDesPositions() {
        Resultat r = Campagne.mesurer(new BancPiege(), List.of("Z9", "A", "M44", "B"));
        assertEquals(List.of("Z9", "A", "M44", "B"), new ArrayList<>(r.mesures().keySet()), "Les mesures suivent l'ordre des positions.");
    }

    @Test
    void echecsDansLOrdre() {
        Resultat r = Campagne.mesurer(new BancPiege(), List.of("X1", "HS2", "A", "X3"));
        assertEquals(List.of("X1 : mesure hors plage", "HS2 : sonde HS2 en maintenance", "X3 : mesure hors plage"), r.echecs(), "Chaque échec prévu est noté, dans l'ordre.");
        assertEquals(1, r.mesures().size(), "Les mesures réussies sont gardées malgré les échecs.");
    }

    @Test
    void bogueRemonte() {
        BancPiege banc = new BancPiege();
        var e = assertThrows(UnsupportedOperationException.class, () -> Campagne.mesurer(banc, List.of("A", "BOGUE", "C")), "Une exception imprévue remonte à l'appelant.");
        assertEquals("bogue du pilote", e.getMessage(), "C'est l'exception d'origine qui remonte.");
        assertEquals(List.of("A", "BOGUE"), banc.rendues, "La sonde est rendue avant que l'exception ne remonte.");
    }

    @Test
    void chaqueSondeRendueUneFois() {
        BancPiege banc = new BancPiege();
        Campagne.mesurer(banc, List.of("A", "X2", "HS1", "B", "X5"));
        assertEquals(banc.ouvertes, banc.rendues, "Chaque sonde réservée est rendue exactement une fois, et seulement elles.");
    }

    @Test
    void aucunePosition() {
        Resultat r = Campagne.mesurer(new BancPiege(), List.of());
        assertTrue(r.mesures().isEmpty() && r.echecs().isEmpty(), "Une campagne sans position ne mesure rien.");
    }
}
