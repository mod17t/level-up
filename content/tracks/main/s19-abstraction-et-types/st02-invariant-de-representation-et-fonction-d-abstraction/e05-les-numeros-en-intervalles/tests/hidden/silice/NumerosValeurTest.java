package silice;

import java.util.ArrayList;
import java.util.BitSet;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.StringJoiner;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class NumerosValeurTest {
    private static final int MAX = Integer.MAX_VALUE;

    private static String attendu(BitSet modele) {
        StringJoiner texte = new StringJoiner(", ", "{", "}");
        for (int d = modele.nextSetBit(0); d >= 0;) {
            int f = modele.nextClearBit(d) - 1;
            texte.add(d == f ? "" + d : d + "-" + f);
            d = modele.nextSetBit(f + 1);
        }
        return texte.toString();
    }

    @Test
    void ensembleVide() {
        Numeros vide = new Numeros();
        assertEquals("{}", vide.toString(), "Le texte d'un ensemble vide n'est pas celui de l'énoncé.");
        assertEquals(0, vide.taille(), "Un ensemble vide ne contient aucun numéro.");
        Numeros vide2 = new Numeros();
        vide2.ajouter(3, 9);
        vide2.retirer(0, 100);
        assertEquals(vide, vide2, "Un ensemble que l'on a vidé est égal à un ensemble neuf.");
        assertEquals(vide.hashCode(), vide2.hashCode(), "Deux ensembles égaux ont le même hashCode, même vides.");
    }

    @Test
    void ajoutDejaContenu() {
        Numeros numeros = new Numeros();
        numeros.ajouter(1, 10);
        numeros.ajouter(3, 5);
        assertEquals("{1-10}", numeros.toString(), "Ajouter des numéros déjà présents ne change pas l'ensemble.");
        assertEquals(10, numeros.taille(), "Un numéro ajouté deux fois ne compte qu'une fois.");
    }

    @Test
    void ajoutQuiAvalePlusieursPlages() {
        Numeros numeros = new Numeros();
        for (int d = 10; d <= 50; d += 10) {
            numeros.ajouter(d, d + 2);
        }
        numeros.ajouter(13, 39);
        assertEquals("{10-42, 50-52}", numeros.toString(), "Une plage ajoutée peut réunir plusieurs plages voisines.");
    }

    @Test
    void retraitSurPlusieursPlages() {
        Numeros numeros = new Numeros();
        for (int d = 10; d <= 50; d += 10) {
            numeros.ajouter(d, d + 2);
        }
        numeros.retirer(12, 40);
        assertEquals("{10-11, 41-42, 50-52}", numeros.toString(), "Un retrait peut entamer une plage, en supprimer d'autres et en entamer une dernière.");
        numeros.retirer(12, 40);
        numeros.retirer(100, 200);
        assertEquals("{10-11, 41-42, 50-52}", numeros.toString(), "Retirer des numéros absents ne change pas l'ensemble.");
    }

    @Test
    void plagesRefusees() {
        Numeros numeros = new Numeros();
        numeros.ajouter(1, 3);
        var e = assertThrows(IllegalArgumentException.class, () -> numeros.ajouter(-1, 3), "Un numéro négatif est refusé.");
        assertEquals("plage invalide : -1-3", e.getMessage(), "Le message de la plage refusée n'est pas celui de l'énoncé.");
        assertThrows(IllegalArgumentException.class, () -> numeros.retirer(3, 2), "Retirer une plage à l'envers est refusé aussi.");
        assertThrows(IllegalArgumentException.class, () -> numeros.retirer(-2, 2), "Retirer une plage qui commence sous zéro est refusé aussi.");
        assertEquals("{1-3}", numeros.toString(), "Après un refus, l'ensemble doit être exactement comme avant.");
        assertFalse(numeros.contient(-1), "Un numéro négatif n'est jamais dans l'ensemble.");
    }

    @Test
    void bornesDuType() {
        Numeros numeros = new Numeros();
        numeros.ajouter(MAX, MAX);
        numeros.ajouter(0, 0);
        assertTrue(numeros.contient(MAX) && numeros.contient(0) && !numeros.contient(1), "Le plus grand et le plus petit numéro permis se rangent comme les autres.");
        numeros.ajouter(0, MAX);
        assertEquals(1L << 31, numeros.taille(), "La taille de l'ensemble de tous les numéros dépasse un int.");
        numeros.ajouter(5, 6);
        assertEquals(1L << 31, numeros.taille(), "Ajouter des numéros à l'ensemble complet ne change pas sa taille.");
        numeros.retirer(1, MAX);
        assertEquals("{0}", numeros.toString(), "Retirer jusqu'au plus grand numéro permis laisse les numéros plus petits.");
    }

    @Test
    void egaliteEntreObjets() {
        Numeros a = new Numeros();
        a.ajouter(1, 3);
        Numeros b = new Numeros();
        b.ajouter(1, 4);
        assertNotEquals(a, b, "Deux ensembles qui n'ont pas les mêmes numéros ne sont pas égaux.");
        assertFalse(a.equals(null), "Un ensemble n'est pas égal à null.");
        assertFalse(a.equals("{1-3}"), "Un ensemble n'est pas égal à son texte.");
        b.retirer(4, 4);
        Set<Numeros> vus = new HashSet<>(List.of(a));
        assertTrue(vus.contains(b), "Un HashSet doit reconnaître un ensemble de même valeur.");
    }

    @Test
    void suiteAuHasard() {
        Random hasard = new Random(1725);
        for (int essai = 0; essai < 200; essai++) {
            Numeros numeros = new Numeros();
            BitSet modele = new BitSet();
            for (int k = 0; k < 25; k++) {
                int debut = hasard.nextInt(40);
                int fin = debut + hasard.nextInt(9);
                if (hasard.nextInt(5) < 3) {
                    numeros.ajouter(debut, fin);
                    modele.set(debut, fin + 1);
                } else {
                    numeros.retirer(debut, fin);
                    modele.clear(debut, fin + 1);
                }
                assertEquals(attendu(modele), numeros.toString(), "Après une suite d'ajouts et de retraits, le texte n'est pas celui de l'ensemble.");
                assertEquals(modele.cardinality(), numeros.taille(), "Après une suite d'ajouts et de retraits, la taille est fausse.");
            }
            Numeros unParUn = new Numeros();
            for (int n = 49; n >= 0; n--) {
                assertEquals(modele.get(n), numeros.contient(n), "Après une suite d'ajouts et de retraits, contient se trompe.");
                if (modele.get(n)) {
                    unParUn.ajouter(n, n);
                }
            }
            assertEquals(unParUn, numeros, "Deux ensembles de même contenu sont égaux, quelle que soit la suite d'appels qui les a construits.");
            assertEquals(unParUn.hashCode(), numeros.hashCode(), "Deux ensembles égaux ont le même hashCode, quelle que soit leur histoire.");
        }
    }

    @Test
    void beaucoupDePlages() {
        List<Integer> debuts = new ArrayList<>();
        for (int i = 0; i < 100_000; i++) {
            debuts.add(20_000 * i);
        }
        Collections.shuffle(debuts, new Random(3));
        long depart = System.nanoTime();
        Numeros numeros = new Numeros();
        for (int d : debuts) {
            numeros.ajouter(d, d + 9_999);
        }
        int presents = 0;
        for (int d : debuts) {
            presents += numeros.contient(d + 5_000) ? 1 : 0;
            presents += numeros.contient(d + 15_000) ? 1 : 0;
        }
        for (int d : debuts) {
            numeros.retirer(d + 100, d + 9_899);
        }
        long ms = (System.nanoTime() - depart) / 1_000_000;
        assertEquals(100_000, presents, "Sur un grand ensemble, contient se trompe.");
        assertEquals(20_000_000L, numeros.taille(), "Sur un grand ensemble, la taille est fausse après les retraits.");
        assertTrue(ms < 3000, "Avec cent mille plages, chaque opération doit rester rapide.");
    }
}
