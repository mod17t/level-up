package gym;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Random;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CacheLimitesTest {
    /** Une référence indépendante, à partir de LinkedHashMap en ordre d'accès. */
    private static Map<String, Integer> reference(int capacite) {
        return new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, Integer> plusAncienne) {
                return size() > capacite;
            }
        };
    }

    @Test
    void ecrireEstUnUsage() {
        Cache c = new Cache(2);
        c.ecrire("A", 1);
        c.ecrire("B", 2);
        c.ecrire("A", 3);
        c.ecrire("C", 4);
        assertNull(c.lire("B"), "Réécrire A en fait la plus récente : B est oubliée.");
        assertEquals(3, c.lire("A"));
    }

    @Test
    void lectureRateeNEstPasUnUsage() {
        Cache c = new Cache(1);
        c.ecrire("A", 1);
        assertNull(c.lire("B"));
        assertEquals(1, c.lire("A"), "Lire une fiche absente ne change rien.");
    }

    @Test
    void capaciteUn() {
        Cache c = new Cache(1);
        c.ecrire("A", 1);
        c.ecrire("B", 2);
        assertNull(c.lire("A"));
        assertEquals(2, c.lire("B"));
        assertEquals(1, c.taille());
    }

    @Test
    void comparaisonAuHasard() {
        Random rng = new Random(13);
        for (int capacite = 1; capacite <= 5; capacite++) {
            Cache c = new Cache(capacite);
            Map<String, Integer> ref = reference(capacite);
            for (int k = 0; k < 2000; k++) {
                String cle = "K" + rng.nextInt(8);
                if (rng.nextBoolean()) {
                    int v = rng.nextInt(100);
                    c.ecrire(cle, v);
                    ref.put(cle, v);
                } else {
                    assertEquals(ref.get(cle), c.lire(cle), "Lecture de " + cle + " (capacité " + capacite + ")");
                }
                assertEquals(ref.size(), c.taille());
            }
        }
    }

    @Test
    void unMillionDOperations() {
        Random rng = new Random(130);
        Cache c = new Cache(50_000);
        Map<String, Integer> ref = reference(50_000);
        String[] cles = new String[120_000];
        for (int i = 0; i < cles.length; i++) {
            cles[i] = "P" + i;
        }
        int ecarts = 0;
        for (int k = 0; k < 1_000_000; k++) {
            String cle = cles[rng.nextInt(cles.length)];
            if (rng.nextInt(3) == 0) {
                c.ecrire(cle, k);
                ref.put(cle, k);
            } else if (!java.util.Objects.equals(ref.get(cle), c.lire(cle))) {
                ecarts++;
            }
        }
        assertEquals(0, ecarts, "Toutes les lectures doivent correspondre.");
        assertEquals(50_000, c.taille());
    }
}
