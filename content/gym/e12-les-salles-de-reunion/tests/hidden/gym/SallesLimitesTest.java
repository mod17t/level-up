package gym;

import java.util.Arrays;
import java.util.Random;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class SallesLimitesTest {
    /** Le plus grand nombre de revues en cours à une même minute : une référence indépendante. */
    private static int pic(int[][] revues) {
        int max = 0;
        for (int[] r : revues) {
            int t = r[0];
            int enCours = 0;
            for (int[] s : revues) {
                if (s[0] <= t && t < s[1]) {
                    enCours++;
                }
            }
            max = Math.max(max, enCours);
        }
        return max;
    }

    @Test
    void comparaisonAuHasard() {
        Random rng = new Random(12);
        for (int k = 0; k < 300; k++) {
            int n = rng.nextInt(12);
            int[][] revues = new int[n][];
            for (int i = 0; i < n; i++) {
                int debut = rng.nextInt(20);
                revues[i] = new int[] {debut, debut + 1 + rng.nextInt(6)};
            }
            assertEquals(pic(revues), Salles.minimum(revues), "Revues : " + Arrays.deepToString(revues));
        }
    }

    @Test
    void tableauNonModifie() {
        int[][] revues = {{9, 12}, {1, 3}, {2, 10}};
        String avant = Arrays.deepToString(revues);
        Salles.minimum(revues);
        assertEquals(avant, Arrays.deepToString(revues), "Le tableau reçu ne doit pas être réordonné.");
    }

    @Test
    void imbriquees() {
        assertEquals(4, Salles.minimum(new int[][] {{0, 100}, {10, 90}, {20, 80}, {30, 70}, {95, 99}}),
            "Quatre revues imbriquées se chevauchent toutes.");
    }

    @Test
    void grandPlanning() {
        int n = 200_000;
        int[][] revues = new int[n][];
        for (int i = 0; i < n; i++) {
            revues[i] = new int[] {i, i + 1000};
        }
        assertEquals(1000, Salles.minimum(revues), "200 000 revues de 1 000 minutes décalées d'une minute.");
        int[][] disjointes = new int[n][];
        for (int i = 0; i < n; i++) {
            disjointes[n - 1 - i] = new int[] {2 * i, 2 * i + 2};
        }
        assertEquals(1, Salles.minimum(disjointes), "200 000 revues bout à bout, données à l'envers.");
    }
}
