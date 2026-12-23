package silice;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class DictionnaireTest {
    private static Dictionnaire<Integer> exemple() {
        return Dictionnaire.<Integer>vide().avec("m", 13).avec("d", 4).avec("t", 20).avec("b", 2).avec("f", 6);
    }

    @Test
    @DisplayName("Chercher une clé présente, puis une clé absente")
    void chercher() {
        assertEquals(Optional.of(4), exemple().chercher("d"));
        assertEquals(Optional.empty(), exemple().chercher("e"));
        assertEquals(5, exemple().taille());
    }

    @Test
    @DisplayName("avec renvoie une nouvelle version, l'ancienne ne bouge pas")
    void avec() {
        Dictionnaire<Integer> v1 = exemple();
        Dictionnaire<Integer> v2 = v1.avec("d", 40);
        assertEquals(Optional.of(40), v2.chercher("d"));
        assertEquals(Optional.of(4), v1.chercher("d"));
        assertEquals(5, v2.taille());
    }

    @Test
    @DisplayName("sans retire une clé qui a deux sous-arbres")
    void sans() {
        Dictionnaire<Integer> v1 = exemple();
        Dictionnaire<Integer> v2 = v1.sans("d");
        assertEquals(List.of("b", "f", "m", "t"), v2.cles());
        assertEquals(List.of("b", "d", "f", "m", "t"), v1.cles());
    }

    @Test
    @DisplayName("Une modification crée peu d'objets : le reste est partagé")
    void partage() {
        Dictionnaire<Integer> v1 = Dictionnaire.vide();
        for (int i = 0; i < 1000; i++) {
            v1 = v1.avec("cle-" + (i * 377) % 1000, i);
        }
        int crees = Partage.objetsNouveaux(v1, v1.avec("cle-500", -1));
        assertTrue(crees <= 100, "Cette modification crée " + crees + " objets pour 1 000 clés.");
    }
}
