package silice;

import java.math.BigInteger;
import java.util.Random;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class AdditionneurCacheTest {
    private static final boolean[] VALEURS = {false, true};

    @Test
    void lesHuitLignesDeLaTable() {
        for (boolean a : VALEURS) {
            for (boolean b : VALEURS) {
                for (boolean r : VALEURS) {
                    int total = (a ? 1 : 0) + (b ? 1 : 0) + (r ? 1 : 0);
                    Colonne c = Additionneur.additionneurComplet(a, b, r);
                    assertEquals(total % 2 == 1, c.somme(), "Le bit posé par une colonne est faux pour l'une des huit combinaisons.");
                    assertEquals(total >= 2, c.retenue(), "La retenue d'une colonne est fausse pour l'une des huit combinaisons.");
                }
            }
        }
    }

    @Test
    void toutesLesAdditionsSurHuitBits() {
        for (int a = 0; a < 256; a++) {
            for (int b = 0; b < 256; b++) {
                int total = a + b + (a & 1);
                Resultat r = Additionneur.additionner(Nombres.octet(a), Nombres.octet(b), (a & 1) == 1);
                assertEquals(8, r.bits().length, "Une addition sur 8 bits rend 8 bits.");
                assertEquals(total % 256, Nombres.valeur(r.bits()).intValue(), "Une addition sur 8 bits donne un résultat faux.");
                assertEquals(total >= 256, r.retenue(), "La retenue finale doit dire si le total dépasse 255.");
            }
        }
    }

    @Test
    void toutesLesSoustractionsSurHuitBits() {
        for (int a = 0; a < 256; a++) {
            for (int b = 0; b < 256; b++) {
                Resultat r = Additionneur.soustraire(Nombres.octet(a), Nombres.octet(b));
                assertEquals((a - b + 256) % 256, Nombres.valeur(r.bits()).intValue(), "Une soustraction sur 8 bits donne un résultat faux.");
                assertEquals(a >= b, r.retenue(), "La retenue finale d'une soustraction doit dire si a est au moins égal à b.");
            }
        }
    }

    @Test
    void autresLongueurs() {
        Random hasard = new Random(1813);
        for (int longueur : new int[] {1, 2, 13, 64, 100}) {
            BigInteger base = BigInteger.ONE.shiftLeft(longueur);
            for (int essai = 0; essai < 50; essai++) {
                BigInteger a = new BigInteger(longueur, hasard);
                BigInteger b = new BigInteger(longueur, hasard);
                Resultat somme = Additionneur.additionner(Nombres.bits(a, longueur), Nombres.bits(b, longueur), false);
                assertEquals(a.add(b).mod(base), Nombres.valeur(somme.bits()), "Le circuit doit marcher pour n'importe quelle longueur de tableau.");
                assertEquals(a.add(b).compareTo(base) >= 0, somme.retenue(), "La retenue finale doit être juste pour n'importe quelle longueur.");
                Resultat ecart = Additionneur.soustraire(Nombres.bits(a, longueur), Nombres.bits(b, longueur));
                assertEquals(a.subtract(b).mod(base), Nombres.valeur(ecart.bits()), "La soustraction doit marcher pour n'importe quelle longueur de tableau.");
            }
        }
    }

    @Test
    void longueursDifferentes() {
        assertThrows(IllegalArgumentException.class, () -> Additionneur.additionner(new boolean[8], new boolean[7], false), "Additionner deux tableaux de longueurs différentes est refusé.");
        assertThrows(IllegalArgumentException.class, () -> Additionneur.additionner(new boolean[7], new boolean[8], false), "Le refus ne dépend pas de l'ordre des deux tableaux.");
        assertThrows(IllegalArgumentException.class, () -> Additionneur.soustraire(new boolean[8], new boolean[9]), "Soustraire deux tableaux de longueurs différentes est refusé.");
    }

    @Test
    void tableauxRecusIntacts() {
        boolean[] a = Nombres.octet(171);
        boolean[] b = Nombres.octet(77);
        Additionneur.additionner(a, b, true);
        Additionneur.soustraire(a, b);
        assertArrayEquals(Nombres.octet(171), a, "Les tableaux reçus ne doivent pas être modifiés.");
        assertArrayEquals(Nombres.octet(77), b, "Les tableaux reçus ne doivent pas être modifiés.");
    }

    @Test
    void estNulRegardeChaqueBit() {
        for (int i = 0; i < 8; i++) {
            assertFalse(Additionneur.estNul(Nombres.octet(1 << i)), "Un seul bit à 1, où qu'il soit, suffit pour que le nombre ne soit pas nul.");
        }
        assertTrue(Additionneur.estNul(new boolean[100]), "Un nombre long dont tous les bits valent 0 est nul.");
        assertFalse(Additionneur.estNul(Nombres.octet(255)), "Un nombre dont tous les bits valent 1 n'est pas nul.");
    }
}
