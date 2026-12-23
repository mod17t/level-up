package gym;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CacheTest {
    @Test
    void exemple() {
        Cache c = new Cache(2);
        c.ecrire("A1", 10);
        c.ecrire("B2", 20);
        assertEquals(10, c.lire("A1"), "A1 est en cache.");
        c.ecrire("C3", 30);
        assertNull(c.lire("B2"), "B2, la moins récente, a été oubliée.");
        assertEquals(10, c.lire("A1"));
        assertEquals(30, c.lire("C3"));
        assertEquals(2, c.taille());
    }

    @Test
    void cleAbsente() {
        assertNull(new Cache(3).lire("Z9"), "Une fiche jamais écrite n'est pas en cache.");
    }

    @Test
    void remplacement() {
        Cache c = new Cache(2);
        c.ecrire("A1", 1);
        c.ecrire("A1", 2);
        assertEquals(2, c.lire("A1"), "La nouvelle valeur remplace l'ancienne.");
        assertEquals(1, c.taille(), "Remplacer ne fait pas grossir le cache.");
    }
}
