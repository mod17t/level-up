package silice;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.TreeMap;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class DictionnaireCacheTest {
    /** Les clés R00000, R00001… dans le désordre (toujours le même). */
    private static List<String> clesMelangees(int n) {
        List<String> cles = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            cles.add(String.format("R%05d", i));
        }
        Collections.shuffle(cles, new Random(19));
        return cles;
    }

    private static Dictionnaire<Integer> rempli(List<String> cles) {
        Dictionnaire<Integer> d = Dictionnaire.vide();
        for (int i = 0; i < cles.size(); i++) {
            d = d.avec(cles.get(i), i);
        }
        return d;
    }

    @Test
    void dictionnaireVide() {
        Dictionnaire<Integer> vide = Dictionnaire.vide();
        assertEquals(0, vide.taille(), "Un dictionnaire vide a une taille nulle.");
        assertEquals(List.of(), vide.cles(), "Un dictionnaire vide n'a aucune clé.");
        assertEquals(Optional.empty(), vide.chercher("a"), "On ne trouve rien dans un dictionnaire vide.");
        vide.avec("a", 1);
        assertEquals(0, vide.taille(), "Le dictionnaire vide reste vide après un ajout.");
    }

    @Test
    void valeursNullRefusees() {
        Dictionnaire<Integer> d = Dictionnaire.vide();
        assertThrows(IllegalArgumentException.class, () -> d.avec(null, 1), "Une clé null est refusée par avec.");
        assertThrows(IllegalArgumentException.class, () -> d.avec("a", null), "Une valeur null est refusée par avec.");
    }

    @Test
    void modificationSansEffet() {
        Dictionnaire<String> d = Dictionnaire.<String>vide().avec("m", "un").avec("c", "deux").avec("x", "trois");
        assertSame(d, d.sans("z"), "Retirer une clé absente renvoie la même version, sans rien créer.");
        assertSame(d, d.avec("c", new String("deux")), "Associer à une clé la valeur égale qu'elle a déjà renvoie la même version.");
        assertEquals(3, d.taille(), "Une modification sans effet ne change pas la taille.");
    }

    @Test
    void retraitDansTousLesCas() {
        Dictionnaire<Integer> d = Dictionnaire.<Integer>vide().avec("m", 1).avec("d", 2).avec("t", 3).avec("b", 4).avec("h", 5).avec("f", 6).avec("j", 7).avec("e", 8).avec("w", 9);
        TreeMap<String, Integer> modele = new TreeMap<>(Map.of("m", 1, "d", 2, "t", 3, "b", 4, "h", 5, "f", 6, "j", 7, "e", 8, "w", 9));
        for (String cle : modele.keySet()) {
            Dictionnaire<Integer> reste = d.sans(cle);
            TreeMap<String, Integer> attendu = new TreeMap<>(modele);
            attendu.remove(cle);
            assertEquals(new ArrayList<>(attendu.keySet()), reste.cles(), "Après un retrait, toutes les autres clés restent, dans l'ordre.");
            assertEquals(Optional.empty(), reste.chercher(cle), "Une clé retirée est introuvable.");
            for (var e : attendu.entrySet()) {
                assertEquals(Optional.of(e.getValue()), reste.chercher(e.getKey()), "Après un retrait, chaque clé restante garde sa valeur.");
            }
            assertEquals(8, reste.taille(), "Un retrait diminue la taille de un.");
        }
        assertEquals(9, d.cles().size(), "La version de départ garde toutes ses clés après les retraits.");
    }

    @Test
    void chaqueVersionResteFidele() {
        Random hasard = new Random(1704);
        Dictionnaire<Integer> d = Dictionnaire.vide();
        TreeMap<String, Integer> modele = new TreeMap<>();
        List<Dictionnaire<Integer>> versions = new ArrayList<>();
        List<TreeMap<String, Integer>> modeles = new ArrayList<>();
        for (int i = 0; i < 1500; i++) {
            String cle = "k" + hasard.nextInt(60);
            if (hasard.nextInt(3) == 0) {
                d = d.sans(cle);
                modele.remove(cle);
            } else {
                int valeur = hasard.nextInt(4);
                d = d.avec(cle, valeur);
                modele.put(cle, valeur);
            }
            versions.add(d);
            modeles.add(new TreeMap<>(modele));
        }
        for (int i = 0; i < versions.size(); i++) {
            Dictionnaire<Integer> version = versions.get(i);
            assertEquals(new ArrayList<>(modeles.get(i).keySet()), version.cles(), "Chaque ancienne version garde ses clés, triées.");
            assertEquals(modeles.get(i).size(), version.taille(), "La taille est le nombre de clés de la version.");
            for (var e : modeles.get(i).entrySet()) {
                assertEquals(Optional.of(e.getValue()), version.chercher(e.getKey()), "Chaque ancienne version garde ses valeurs.");
            }
        }
    }

    @Test
    void clesNonModifiables() {
        List<String> cles = Dictionnaire.<Integer>vide().avec("a", 1).avec("b", 2).cles();
        assertThrows(UnsupportedOperationException.class, () -> cles.add("c"), "La liste des clés refuse les ajouts.");
        assertThrows(UnsupportedOperationException.class, () -> cles.remove(0), "La liste des clés refuse les retraits.");
    }

    @Test
    void peuDObjetsCrees() {
        List<String> cles = clesMelangees(10_000);
        Dictionnaire<Integer> d = rempli(cles);
        for (int i = 0; i < cles.size(); i += 997) {
            String cle = cles.get(i);
            assertTrue(Partage.objetsNouveaux(d, d.avec(cle, -1)) <= 100, "Changer une valeur ne recopie que le chemin jusqu'à elle.");
            assertTrue(Partage.objetsNouveaux(d, d.avec(cle + "-bis", 1)) <= 100, "Ajouter une clé ne recopie que le chemin jusqu'à sa place.");
            assertTrue(Partage.objetsNouveaux(d, d.sans(cle)) <= 100, "Retirer une clé ne recopie qu'un chemin de l'arbre.");
        }
    }

    @Test
    void clesDansLOrdreAlphabetique() {
        List<String> cles = clesMelangees(2_000);
        Collections.sort(cles);
        Dictionnaire<Integer> d = rempli(cles);
        assertEquals(cles, d.cles(), "Des clés ajoutées dans l'ordre alphabétique sont toutes rangées.");
        for (String cle : cles) {
            d = d.sans(cle);
        }
        assertEquals(0, d.taille(), "On peut retirer toutes les clés une à une.");
    }

    @Test
    void desDizainesDeMilliersDeVersions() {
        List<String> cles = clesMelangees(20_000);
        Dictionnaire<Integer> d = rempli(cles);
        List<Dictionnaire<Integer>> versions = new ArrayList<>();
        for (int i = 0; i < 50_000; i++) {
            String cle = cles.get(i % cles.size());
            d = i % 5 == 4 ? d.sans(cle) : d.avec(cle, -i - 1);
            versions.add(d);
        }
        for (int i = 0; i < versions.size(); i++) {
            Optional<Integer> attendue = i % 5 == 4 ? Optional.empty() : Optional.of(-i - 1);
            assertEquals(attendue, versions.get(i).chercher(cles.get(i % cles.size())), "Chaque version garde la modification qui l'a créée.");
        }
        assertEquals(20_000 - 1, versions.get(4).taille(), "Une ancienne version garde sa taille.");
    }
}
