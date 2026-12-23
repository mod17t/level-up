package silice;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CoordonneeLimitesTest {
    @Test
    void cleDeHashMap() {
        Map<Coordonnee, Integer> defauts = new HashMap<>();
        defauts.merge(new Coordonnee(1, 1), 1, Integer::sum);
        defauts.merge(new Coordonnee(1, 1), 1, Integer::sum);
        assertEquals(Map.of(new Coordonnee(1, 1), 2), defauts, "Deux coordonnées égales désignent la même clé.");
    }

    @Test
    void egaliteStricte() {
        Coordonnee c = new Coordonnee(1, 2);
        assertNotEquals(new Coordonnee(2, 1), c, "x et y ne sont pas interchangeables.");
        assertFalse(c.equals(null), "Une coordonnée n'est pas égale à null.");
        assertFalse(c.equals("(1, 2)"), "Une coordonnée n'est pas égale à une chaîne.");
        assertEquals(new Coordonnee(7, 9).hashCode(), new Coordonnee(7, 9).hashCode(), "Deux coordonnées égales ont le même hashCode.");
    }

    @Test
    void coordonneeNegative() {
        var e = assertThrows(IllegalArgumentException.class, () -> new Coordonnee(-1, 4), "Une coordonnée négative est refusée.");
        assertEquals("coordonnée invalide : (-1, 4)", e.getMessage(), "Le message affiche la coordonnée refusée.");
        assertThrows(IllegalArgumentException.class, () -> new Coordonnee(2, -3), "Un y négatif est refusé.");
    }

    @Test
    void voisinesDansUnCoin() {
        assertEquals(List.of(new Coordonnee(1, 0), new Coordonnee(0, 1)), new Coordonnee(0, 0).voisines(3, 3), "Dans le coin, seules deux voisines existent.");
        assertEquals(List.of(new Coordonnee(2, 1), new Coordonnee(1, 2)), new Coordonnee(2, 2).voisines(3, 3), "Dans le coin opposé aussi.");
    }

    @Test
    void plaquetteDUneCase() {
        assertEquals(List.of(), new Coordonnee(0, 0).voisines(1, 1), "Une plaquette d'une case n'a pas de voisines.");
    }

    @Test
    void bordDroit() {
        assertEquals(List.of(new Coordonnee(4, 1), new Coordonnee(4, 3), new Coordonnee(3, 2)), new Coordonnee(4, 2).voisines(5, 4), "Au bord droit, il n'y a pas de voisine à droite.");
    }
}
