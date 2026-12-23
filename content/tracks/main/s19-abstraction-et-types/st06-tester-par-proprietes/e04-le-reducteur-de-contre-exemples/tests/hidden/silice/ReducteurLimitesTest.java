package silice;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.function.Predicate;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ReducteurLimitesTest {
    /** Vérifie les trois promesses, sans imposer lequel des extraits permis est renvoyé. */
    private static <T> List<T> verifie(List<T> liste, Predicate<List<T>> echoue) {
        List<T> extrait = Reducteur.reduire(liste, echoue);
        assertTrue(echoue.test(new ArrayList<>(extrait)), "L'extrait renvoyé doit échouer lui aussi.");
        int trouve = 0;
        for (T element : liste) {
            if (trouve < extrait.size() && element.equals(extrait.get(trouve))) {
                trouve++;
            }
        }
        assertEquals(extrait.size(), trouve, "L'extrait contient seulement des éléments de la liste, dans leur ordre.");
        for (int i = 0; i < extrait.size(); i++) {
            List<T> reste = new ArrayList<>(extrait);
            reste.remove(i);
            assertFalse(echoue.test(reste), "On peut encore retirer un élément de l'extrait sans que l'échec disparaisse.");
        }
        return extrait;
    }

    @Test
    void coupablesAuxDeuxBouts() {
        List<Integer> liste = List.of(9, 1, 2, 3, 4, 5, 8);
        assertEquals(2, verifie(liste, l -> l.contains(9) && l.contains(8)).size(), "Les éléments utiles à l'échec restent, où qu'ils soient dans la liste.");
    }

    @Test
    void valeursEnDouble() {
        Predicate<List<Integer>> deuxFoisSept = l -> l.stream().filter(x -> x == 7).count() >= 2;
        assertEquals(List.of(7, 7), verifie(List.of(7, 3, 7, 7, 5, 7), deuxFoisSept), "Deux éléments égaux sont deux éléments : chacun se retire séparément.");
    }

    @Test
    void ordreUtile() {
        Predicate<List<Integer>> descente = l -> {
            for (int i = 1; i < l.size(); i++) {
                if (l.get(i) < l.get(i - 1)) {
                    return true;
                }
            }
            return false;
        };
        assertEquals(2, verifie(List.of(10, 20, 30, 25, 40, 50, 60), descente).size(), "Un échec qui dépend de l'ordre se réduit aussi.");
    }

    @Test
    void retraitDevenuPossible() {
        verifie(List.of("c", "b", "x"), l -> l.contains("x") && (!l.contains("b") || l.contains("c")));
        verifie(List.of("x", "c", "d", "b"), l -> l.contains("x") && (!l.contains("b") || l.contains("c")) && (!l.contains("c") || l.contains("d")));
    }

    @Test
    void echecSelonLaTaille() {
        verifie(List.of(1, 2, 3, 4, 5, 6, 7, 8), l -> l.size() >= 3);
        verifie(List.of(1, 2, 3, 4, 5, 6, 7, 8, 9), l -> !l.isEmpty() && l.size() % 3 == 0);
    }

    @Test
    void toutEstNecessaire() {
        List<Integer> liste = List.of(4, 5, 6);
        assertEquals(liste, verifie(liste, l -> l.size() == 3), "Si chaque élément est nécessaire, la liste revient entière.");
    }

    @Test
    void listeVideRenvoyee() {
        assertEquals(List.of(), Reducteur.reduire(List.of(1, 2, 3), l -> true), "Quand la liste vide échoue aussi, c'est elle qu'on renvoie.");
        assertEquals(List.of(), Reducteur.reduire(List.<Integer>of(), l -> true), "Une liste déjà vide qui échoue est renvoyée vide.");
    }

    @Test
    void listeRecueInchangee() {
        List<Integer> liste = new ArrayList<>(List.of(1, 2, 3, 4));
        Reducteur.reduire(liste, l -> l.contains(3));
        assertEquals(List.of(1, 2, 3, 4), liste, "La liste reçue n'est pas modifiée.");
    }

    @Test
    void listeVideRefusee() {
        assertThrows(IllegalArgumentException.class, () -> Reducteur.reduire(List.<Integer>of(), l -> !l.isEmpty()), "Une liste vide qui n'échoue pas est refusée elle aussi.");
    }

    @Test
    void tiragesAuHasard() {
        Random hasard = new Random(1905);
        for (int essai = 0; essai < 300; essai++) {
            List<Integer> liste = new ArrayList<>();
            int longueur = 1 + hasard.nextInt(12);
            for (int i = 0; i < longueur; i++) {
                liste.add(hasard.nextInt(6));
            }
            int cible = liste.get(hasard.nextInt(longueur));
            int gene = hasard.nextInt(6);
            int secours = hasard.nextInt(6);
            Predicate<List<Integer>> echoue = l -> l.contains(cible) && (!l.contains(gene) || l.contains(secours));
            if (echoue.test(liste)) {
                verifie(liste, echoue);
            }
        }
    }

    @Test
    void grandeListe() {
        List<Integer> liste = new ArrayList<>();
        for (int i = 0; i < 10_000; i++) {
            liste.add(i);
        }
        int[] appels = {0};
        List<Integer> extrait = Reducteur.reduire(liste, l -> {
            appels[0]++;
            return l.contains(12) && l.contains(5_003) && l.contains(9_871);
        });
        assertEquals(List.of(12, 5_003, 9_871), extrait, "Une grande liste se réduit aux seuls éléments coupables.");
        assertTrue(appels[0] <= 1_000, "Trop d'appels au prédicat : sur une grande liste, retirer les éléments un par un coûte trop cher.");
    }
}
