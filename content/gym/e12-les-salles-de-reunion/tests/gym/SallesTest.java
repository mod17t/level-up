package gym;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class SallesTest {
    @Test
    void exemple() {
        assertEquals(2, Salles.minimum(new int[][] {{0, 30}, {5, 10}, {15, 20}}), "Deux revues pendant la longue.");
    }

    @Test
    void sansChevauchement() {
        assertEquals(1, Salles.minimum(new int[][] {{7, 10}, {2, 4}}), "Les revues ne se chevauchent pas.");
    }

    @Test
    void finExclue() {
        assertEquals(1, Salles.minimum(new int[][] {{1, 5}, {5, 9}}), "Une revue qui finit à 5 libère la salle pour 5.");
    }

    @Test
    void aucuneRevue() {
        assertEquals(0, Salles.minimum(new int[0][]), "Aucune revue, aucune salle.");
    }
}
