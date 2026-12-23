package gym;

import java.util.Random;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class GrappesLimitesTest {
    /** Référence naïve : une étiquette par serveur, réétiquetée à chaque fusion (petites tailles seulement). */
    private static final class Etiquettes {
        final int[] e;

        Etiquettes(int n) {
            e = new int[n];
            for (int i = 0; i < n; i++) {
                e[i] = i;
            }
        }

        void relier(int a, int b) {
            int ea = e[a], eb = e[b];
            for (int i = 0; i < e.length; i++) {
                if (e[i] == eb) {
                    e[i] = ea;
                }
            }
        }

        int nombre() {
            return (int) java.util.Arrays.stream(e).distinct().count();
        }

        int taille(int a) {
            return (int) java.util.Arrays.stream(e).filter(x -> x == e[a]).count();
        }
    }

    @Test
    void relierDeuxFois() {
        Grappes g = new Grappes(4);
        g.relier(0, 1);
        g.relier(1, 0);
        g.relier(2, 2);
        assertEquals(3, g.nombre(), "Relier deux serveurs déjà ensemble ne change rien.");
        assertEquals(2, g.taille(0));
    }

    @Test
    void comparaisonAuHasard() {
        Random rng = new Random(14);
        for (int essai = 0; essai < 50; essai++) {
            int n = 1 + rng.nextInt(15);
            Grappes g = new Grappes(n);
            Etiquettes ref = new Etiquettes(n);
            for (int k = 0; k < 40; k++) {
                int a = rng.nextInt(n), b = rng.nextInt(n);
                if (rng.nextBoolean()) {
                    g.relier(a, b);
                    ref.relier(a, b);
                }
                assertEquals(ref.e[a] == ref.e[b], g.ensemble(a, b));
                assertEquals(ref.nombre(), g.nombre());
                assertEquals(ref.taille(a), g.taille(a));
            }
        }
    }

    @Test
    void longueChaine() {
        int n = 1_000_000;
        Grappes g = new Grappes(n);
        for (int i = 1; i < n; i++) {
            g.relier(i - 1, i);
        }
        assertEquals(1, g.nombre());
        assertEquals(n, g.taille(0));
        for (int i = 0; i < n; i += 1000) {
            assertTrue(g.ensemble(0, i));
        }
    }

    @Test
    void unMillionDOperations() {
        int n = 1_000_000;
        Random rng = new Random(140);
        Grappes g = new Grappes(n);
        int fusions = 0;
        for (int k = 0; k < 1_000_000; k++) {
            int a = rng.nextInt(n), b = rng.nextInt(n);
            if (k % 2 == 0) {
                if (!g.ensemble(a, b)) {
                    fusions++;
                }
                g.relier(a, b);
            } else {
                g.taille(a);
            }
        }
        assertEquals(n - fusions, g.nombre(), "Chaque fusion réussie retire exactement une grappe.");
    }
}
