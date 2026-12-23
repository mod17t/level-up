package silice;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import java.util.function.Predicate;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ListesReglesTest {
    @Test
    void listesVides() {
        List<Integer> vide = List.of();
        assertEquals(List.of(), Listes.transformer(vide, x -> x + 1), "Transformer une liste vide donne une liste vide.");
        assertEquals(List.of(), Listes.filtrer(vide, x -> true), "Filtrer une liste vide donne une liste vide.");
        assertEquals("rien", Listes.reduire(vide, "rien", (texte, x) -> texte + x), "Réduire une liste vide donne l'élément de départ.");
        assertTrue(Listes.tous(vide, x -> false), "Dans une liste vide, aucun élément n'échoue.");
        assertEquals(1.0, Listes.produit(List.of()), 1e-9, "Un produit vide vaut l'élément neutre de la multiplication.");
    }

    @Test
    void ordreDeLaReduction() {
        assertEquals(4, Listes.reduire(List.of(9, 4, 2, 1), 20, (reste, x) -> reste - x), "La réduction part de la gauche : l'absorbé est le premier argument.");
        assertEquals(List.of(1, 2, 3), Listes.reduire(List.of("a", "bb", "ccc"), List.<Integer>of(), (longueurs, texte) -> {
            List<Integer> suite = new ArrayList<>(longueurs);
            suite.add(texte.length());
            return suite;
        }), "L'absorbé peut être d'un autre type que les éléments.");
    }

    @Test
    void unAppelParElement() {
        List<Integer> vus = new ArrayList<>();
        Listes.transformer(List.of(3, 1, 2), x -> {
            vus.add(x);
            return x;
        });
        assertEquals(List.of(3, 1, 2), vus, "transformer appelle la fonction une fois par élément, dans l'ordre.");
        vus.clear();
        Listes.filtrer(List.of(3, 1, 2), x -> {
            vus.add(x);
            return x > 1;
        });
        assertEquals(List.of(3, 1, 2), vus, "filtrer teste chaque élément une seule fois, dans l'ordre.");
        vus.clear();
        Listes.reduire(List.of(3, 1, 2), 0, (total, x) -> {
            vus.add(x);
            return total + x;
        });
        assertEquals(List.of(3, 1, 2), vus, "reduire absorbe chaque élément une seule fois, dans l'ordre.");
    }

    @Test
    void doublonsEtOrdre() {
        assertEquals(List.of(4, 4, 6), Listes.filtrer(List.of(4, 1, 4, 3, 6), x -> x % 2 == 0), "filtrer garde les doublons et l'ordre.");
        assertEquals(List.of(0, 0, 0), Listes.transformer(List.of(1, 2, 3), x -> 0), "transformer garde un résultat par élément, même s'ils sont égaux.");
    }

    @Test
    void listeRecueIntacte() {
        List<Integer> recue = new ArrayList<>(List.of(3, 1, 2));
        List<Integer> doubles = Listes.transformer(recue, x -> 2 * x);
        List<Integer> toutes = Listes.filtrer(recue, x -> true);
        assertEquals(List.of(3, 1, 2), recue, "La liste reçue n'est pas modifiée.");
        recue.add(9);
        assertEquals(List.of(6, 2, 4), doubles, "La liste transformée ne suit pas les changements de la liste reçue.");
        assertEquals(List.of(3, 1, 2), toutes, "La liste filtrée est une nouvelle liste, même quand tout est gardé.");
    }

    @Test
    void tousParcourtJusquAuBout() {
        assertFalse(Listes.tous(List.of(5, 6, 1), x -> x > 4), "Un seul échec, même en dernier, suffit pour répondre non.");
        assertFalse(Listes.tous(List.of(1, 5, 6), x -> x > 4), "Un échec au début compte aussi.");
    }

    @Test
    void produitDePlusieursFacteurs() {
        assertEquals(-3.0, Listes.produit(List.of(0.5, -2.0, 3.0)), 1e-9, "Tous les facteurs comptent, signe compris.");
        assertEquals(0.0, Listes.produit(List.of(4.0, 0.0)), 1e-9, "Un facteur nul annule le produit.");
    }

    @Test
    void fonctionsPlusGenerales() {
        Function<Object, String> texte = String::valueOf;
        Predicate<Object> nombre = x -> x instanceof Integer;
        List<CharSequence> textes = Listes.transformer(List.of(1, 2), texte);
        assertEquals(List.of("1", "2"), textes, "Une fonction plus générale que le type des éléments est acceptée.");
        assertEquals(List.of(1, 2), Listes.filtrer(List.of(1, 2), nombre), "Un prédicat sur un type plus général est accepté.");
    }

    @Test
    void grandeListe() {
        List<Integer> mesures = new ArrayList<>();
        for (int i = 0; i < 300_000; i++) {
            mesures.add(i);
        }
        List<Integer> doubles = Listes.transformer(mesures, x -> 2 * x);
        List<Integer> pairs = Listes.filtrer(mesures, x -> x % 2 == 0);
        long total = Listes.reduire(mesures, 0L, (somme, x) -> somme + x);
        assertEquals(300_000, doubles.size(), "Une grande liste garde un résultat par élément.");
        assertEquals(599_998, doubles.get(299_999), "Une grande liste est transformée jusqu'au dernier élément.");
        assertEquals(150_000, pairs.size(), "Une grande liste est filtrée jusqu'au dernier élément.");
        assertEquals(44_999_850_000L, total, "Une grande liste est réduite jusqu'au dernier élément.");
        assertTrue(Listes.tous(mesures, x -> x >= 0), "Une grande liste est vérifiée jusqu'au dernier élément.");
    }
}
