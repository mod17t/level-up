package silice;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ListeTest {
    private static Liste<String> abc() {
        return Liste.<String>vide().ajout("c").ajout("b").ajout("a");
    }

    @Test
    @DisplayName("versListe donne les éléments dans l'ordre")
    void versListe() {
        assertEquals(List.of("a", "b", "c"), abc().versListe());
        assertEquals(List.of(), Liste.vide().versListe());
    }

    @Test
    @DisplayName("Lire un élément par sa position")
    void element() {
        assertEquals("a", abc().element(0));
        assertEquals("c", abc().element(2));
        assertThrows(IndexOutOfBoundsException.class, () -> abc().element(3));
    }

    @Test
    @DisplayName("Remplacer renvoie une nouvelle version, l'ancienne ne bouge pas")
    void remplacer() {
        Liste<String> v1 = abc();
        Liste<String> v2 = v1.remplacer(1, "X");
        assertEquals(List.of("a", "X", "c"), v2.versListe());
        assertEquals(List.of("a", "b", "c"), v1.versListe());
    }

    @Test
    @DisplayName("Mettre deux listes bout à bout")
    void suivieDe() {
        Liste<String> fin = Liste.<String>vide().ajout("e").ajout("d");
        assertEquals(List.of("a", "b", "c", "d", "e"), abc().suivieDe(fin).versListe());
        assertEquals(List.of("d", "e"), fin.versListe());
    }
}
