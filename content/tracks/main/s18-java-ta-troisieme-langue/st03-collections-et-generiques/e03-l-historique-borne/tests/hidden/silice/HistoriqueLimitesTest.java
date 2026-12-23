package silice;

import java.util.List;
import java.util.NoSuchElementException;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class HistoriqueLimitesTest {
    @Test
    void capaciteInvalide() {
        var e = assertThrows(IllegalArgumentException.class, () -> new Historique<Integer>(0), "Une capacité nulle est refusée.");
        assertEquals("capacité invalide : 0", e.getMessage(), "Le message nomme la capacité refusée.");
    }

    @Test
    void elementNull() {
        Historique<String> h = new Historique<>(2);
        var e = assertThrows(IllegalArgumentException.class, () -> h.ajouter(null), "Un élément null est refusé.");
        assertEquals("élément null", e.getMessage(), "Le message dit que l'élément est null.");
        assertEquals(0, h.taille(), "Un élément refusé n'est pas ajouté.");
    }

    @Test
    void elementsNonModifiables() {
        Historique<Integer> h = new Historique<>(2);
        h.ajouter(1);
        assertThrows(UnsupportedOperationException.class, () -> h.elements().add(2), "La liste renvoyée refuse les ajouts.");
        assertEquals(1, h.taille(), "L'historique n'a pas changé.");
    }

    @Test
    void capaciteUn() {
        Historique<Integer> h = new Historique<>(1);
        h.ajouter(1);
        h.ajouter(2);
        assertEquals(List.of(2), h.elements(), "Avec une capacité de 1, seul le plus récent reste.");
    }

    @Test
    void millionDAjoutsRapides() {
        Historique<Integer> h = new Historique<>(100_000);
        long debut = System.nanoTime();
        for (int i = 0; i < 1_000_000; i++) {
            h.ajouter(i);
        }
        long ms = (System.nanoTime() - debut) / 1_000_000;
        assertEquals(999_999, h.plusRecent(), "Le plus récent est le dernier ajouté.");
        assertEquals(100_000, h.taille(), "L'historique ne dépasse pas sa capacité.");
        assertTrue(ms < 1500, "Un million d'ajouts dans un historique de 100 000 éléments doit prendre moins d'une seconde et demie.");
    }

    @Test
    void maximumVide() {
        assertThrows(NoSuchElementException.class, () -> Historique.maximum(List.<Integer>of()), "Le maximum d'une liste vide n'existe pas.");
    }

    @Test
    void maximumNegatifs() {
        assertEquals(-3, Historique.maximum(List.of(-7, -3, -12)), "Le maximum de nombres négatifs est le plus proche de zéro.");
    }
}
