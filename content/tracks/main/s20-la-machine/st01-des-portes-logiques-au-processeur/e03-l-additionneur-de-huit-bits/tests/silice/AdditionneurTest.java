package silice;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class AdditionneurTest {
    @Test
    @DisplayName("Additionneur complet : totaux 0, 1, 2 et 3")
    void colonne() {
        assertEquals(new Colonne(false, false), Additionneur.additionneurComplet(false, false, false), "0 + 0 + 0");
        assertEquals(new Colonne(true, false), Additionneur.additionneurComplet(false, true, false), "0 + 1 + 0");
        assertEquals(new Colonne(false, true), Additionneur.additionneurComplet(true, false, true), "1 + 0 + 1");
        assertEquals(new Colonne(true, true), Additionneur.additionneurComplet(true, true, true), "1 + 1 + 1");
    }

    private static void addition(int a, int b, boolean entrante, int somme, boolean retenue) {
        Resultat r = Additionneur.additionner(Nombres.octet(a), Nombres.octet(b), entrante);
        String calcul = a + " + " + b + (entrante ? " + 1" : "");
        assertEquals(somme, Nombres.valeur(r.bits()).intValue(), calcul + ", valeur des bits");
        assertEquals(retenue, r.retenue(), calcul + ", retenue finale");
    }

    @Test
    @DisplayName("Additions sur 8 bits : 6 + 3, 200 + 100, 15 + 16 + 1")
    void additions() {
        addition(6, 3, false, 9, false);
        addition(200, 100, false, 44, true);
        addition(15, 16, true, 32, false);
    }

    @Test
    @DisplayName("Soustractions sur 8 bits : 9 - 5 et 5 - 9")
    void soustractions() {
        Resultat neufMoinsCinq = Additionneur.soustraire(Nombres.octet(9), Nombres.octet(5));
        assertEquals(4, Nombres.valeur(neufMoinsCinq.bits()).intValue(), "9 - 5, valeur des bits");
        assertTrue(neufMoinsCinq.retenue(), "9 - 5, retenue finale");
        Resultat cinqMoinsNeuf = Additionneur.soustraire(Nombres.octet(5), Nombres.octet(9));
        assertEquals(252, Nombres.valeur(cinqMoinsNeuf.bits()).intValue(), "5 - 9, valeur des bits");
        assertFalse(cinqMoinsNeuf.retenue(), "5 - 9, retenue finale");
    }

    @Test
    @DisplayName("estNul reconnaît zéro")
    void nul() {
        assertTrue(Additionneur.estNul(Nombres.octet(0)), "estNul de 0");
        assertFalse(Additionneur.estNul(Nombres.octet(1)), "estNul de 1");
    }
}
