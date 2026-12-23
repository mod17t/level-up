package silice;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ModulesContratTest {
    /** Vérifie chaque garantie du contrat, sans supposer quelles paires ont été choisies. */
    private static void verifier(List<Puce> puces, int ecartMax, Appariement r) {
        List<Puce> placees = new ArrayList<>(r.seules());
        for (Paire paire : r.paires()) {
            placees.add(paire.a());
            placees.add(paire.b());
            assertTrue(paire.a().categorie() != Categorie.REBUT && paire.b().categorie() != Categorie.REBUT, "Une puce au rebut ne doit jamais être dans une paire.");
            assertTrue(Math.abs(paire.a().frequence() - paire.b().frequence()) <= ecartMax, "Les deux puces d'une paire ont des fréquences trop éloignées.");
        }
        Set<Puce> distinctes = new HashSet<>(placees);
        assertEquals(distinctes.size(), placees.size(), "Une même puce figure à plusieurs endroits du résultat.");
        assertTrue(distinctes.containsAll(puces), "Une puce reçue ne figure nulle part dans le résultat.");
        assertEquals(puces.size(), placees.size(), "Le résultat contient une puce qui n'a pas été reçue.");
        List<Integer> frequences = new ArrayList<>();
        for (Puce puce : r.seules()) {
            if (puce.categorie() != Categorie.REBUT) {
                frequences.add(puce.frequence());
            }
        }
        Collections.sort(frequences);
        for (int i = 1; i < frequences.size(); i++) {
            assertTrue(frequences.get(i) - frequences.get(i - 1) > ecartMax, "Deux puces restées seules étaient compatibles entre elles.");
        }
    }

    @Test
    void ecartNegatif() {
        var e = assertThrows(IllegalArgumentException.class, () -> Modules.apparier(List.of(), -3), "Un écart négatif est refusé, même sans aucune puce.");
        assertEquals("écart invalide : -3", e.getMessage(), "Le message de l'écart refusé n'est pas celui de l'énoncé.");
    }

    @Test
    void plusieursDoublons() {
        List<Puce> puces = List.of(new Puce("W31-1", 3000, 1200), new Puce("W31-2", 2900, 1200), new Puce("W31-2", 2000, 1200), new Puce("W31-1", 2500, 1200));
        var e = assertThrows(IllegalArgumentException.class, () -> Modules.apparier(puces, 100), "Un identifiant en double est refusé, même entre deux puces incompatibles.");
        assertTrue(Set.of("puce en double : W31-1", "puce en double : W31-2").contains(e.getMessage()), "Le message doit nommer l'un des identifiants en double.");
    }

    @Test
    void doublonAuRebut() {
        List<Puce> puces = List.of(new Puce("W31-7", 900, 1200), new Puce("W31-7", 3000, 1200));
        assertThrows(IllegalArgumentException.class, () -> Modules.apparier(puces, 100), "Un identifiant en double est refusé même si l'une des puces est au rebut.");
    }

    @Test
    void aucunePuce() {
        Appariement r = Modules.apparier(List.of(), 100);
        assertTrue(r.paires().isEmpty() && r.seules().isEmpty(), "Sans aucune puce, le résultat est vide.");
    }

    @Test
    void bornePile() {
        List<Puce> puces = List.of(new Puce("W32-1", 3000, 1200), new Puce("W32-2", 3100, 1200));
        Appariement r = Modules.apparier(puces, 100);
        assertEquals(1, r.paires().size(), "Un écart égal au maximum est encore permis.");
        verifier(puces, 100, r);
        assertEquals(0, Modules.apparier(puces, 99).paires().size(), "Un écart supérieur au maximum ne permet pas la paire.");
    }

    @Test
    void ecartNul() {
        List<Puce> puces = List.of(new Puce("W32-3", 3000, 1200), new Puce("W32-4", 3000, 1500), new Puce("W32-5", 3001, 1200));
        verifier(puces, 0, Modules.apparier(puces, 0));
        assertEquals(1, Modules.apparier(puces, 0).paires().size(), "Avec un écart maximal nul, deux fréquences égales forment encore une paire.");
    }

    @Test
    void puceAuRebut() {
        List<Puce> puces = List.of(new Puce("W33-1", 1000, 1200), new Puce("W33-2", 1010, 1200), new Puce("W33-3", 3300, 6000), new Puce("W33-4", 3310, 1200));
        Appariement r = Modules.apparier(puces, 100);
        verifier(puces, 100, r);
    }

    @Test
    void rebutEntreDeuxPucesCompatibles() {
        List<Puce> puces = List.of(new Puce("W33-5", 3000, 1200), new Puce("W33-6", 3010, 5500), new Puce("W33-7", 3020, 1200));
        verifier(puces, 50, Modules.apparier(puces, 50));
    }

    @Test
    void listeRecueIntacte() {
        List<Puce> puces = new ArrayList<>(List.of(new Puce("W34-3", 3300, 1200), new Puce("W34-1", 2900, 1200), new Puce("W34-2", 3000, 1200)));
        List<Puce> avant = List.copyOf(puces);
        Modules.apparier(puces, 150);
        assertEquals(avant, puces, "La liste reçue ne doit pas être modifiée.");
        verifier(avant, 150, Modules.apparier(avant, 150));
    }

    @Test
    void lotsAuHasard() {
        Random hasard = new Random(1914);
        for (int essai = 0; essai < 400; essai++) {
            int taille = hasard.nextInt(13);
            List<Puce> puces = new ArrayList<>();
            for (int i = 0; i < taille; i++) {
                puces.add(new Puce("W35-" + i, 1700 + hasard.nextInt(400), hasard.nextInt(6) == 0 ? 5001 : 1200));
            }
            Collections.shuffle(puces, hasard);
            int ecartMax = hasard.nextInt(90);
            verifier(puces, ecartMax, Modules.apparier(puces, ecartMax));
        }
    }

    @Test
    void grandLot() {
        List<Puce> puces = new ArrayList<>();
        for (int i = 0; i < 200_000; i++) {
            puces.add(new Puce("W36-" + i, 2000 + 10 * i, 1200));
        }
        Collections.shuffle(puces, new Random(7));
        long debut = System.nanoTime();
        Appariement r = Modules.apparier(puces, 5);
        long ms = (System.nanoTime() - debut) / 1_000_000;
        verifier(puces, 5, r);
        assertTrue(ms < 3000, "Un très grand lot doit être apparié en moins de trois secondes.");
    }
}
