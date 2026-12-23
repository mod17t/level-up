package silice;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class NumerosTest {
    @Test
    @DisplayName("Ajouter des plages séparées, puis les compter")
    void plagesSeparees() {
        Numeros numeros = new Numeros();
        numeros.ajouter(10, 12);
        numeros.ajouter(1, 5);
        numeros.ajouter(8, 8);
        assertEquals("{1-5, 8, 10-12}", numeros.toString());
        assertEquals(9, numeros.taille());
        assertTrue(numeros.contient(12));
        assertFalse(numeros.contient(9));
    }

    @Test
    @DisplayName("Deux façons de construire le même ensemble donnent des objets égaux")
    void memeValeur() {
        Numeros enDeuxFois = new Numeros();
        enDeuxFois.ajouter(6, 10);
        enDeuxFois.ajouter(1, 5);
        Numeros enUneFois = new Numeros();
        enUneFois.ajouter(1, 10);
        assertEquals("{1-10}", enDeuxFois.toString());
        assertEquals(enUneFois, enDeuxFois);
        assertEquals(enUneFois.hashCode(), enDeuxFois.hashCode());
    }

    @Test
    @DisplayName("Retirer au milieu d'une plage la coupe en deux")
    void retirerAuMilieu() {
        Numeros numeros = new Numeros();
        numeros.ajouter(1, 10);
        numeros.retirer(4, 6);
        assertEquals("{1-3, 7-10}", numeros.toString());
    }

    @Test
    @DisplayName("Une plage à l'envers est refusée")
    void plageInvalide() {
        var e = assertThrows(IllegalArgumentException.class, () -> new Numeros().ajouter(5, 3));
        assertEquals("plage invalide : 5-3", e.getMessage());
    }
}
