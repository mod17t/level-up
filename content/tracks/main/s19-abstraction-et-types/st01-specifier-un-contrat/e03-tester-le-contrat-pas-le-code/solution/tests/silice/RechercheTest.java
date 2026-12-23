package silice;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RechercheTest {
    /** Cinq puces d'identifiants différents ; deux d'entre elles consomment 1100 mW. */
    private static List<Puce> lot() {
        return new ArrayList<>(List.of(
            new Puce("W12-1", 3000, 1500),
            new Puce("W12-2", 2800, 1100),
            new Puce("W12-3", 3300, 900),
            new Puce("W12-4", 3400, 1100),
            new Puce("W12-5", 2000, 1300)));
    }

    /** Vérifie tout ce que promet plusSobres, et rien de plus. */
    private static void verifierPlusSobres(List<Puce> puces, int n) {
        List<Puce> choisies = Recherche.plusSobres(puces, n);
        assertEquals(n, choisies.size());
        assertEquals(n, new HashSet<>(choisies).size());
        assertTrue(puces.containsAll(choisies));
        for (Puce laissee : puces) {
            if (!choisies.contains(laissee)) {
                for (Puce choisie : choisies) {
                    assertTrue(choisie.consommation() <= laissee.consommation());
                }
            }
        }
    }

    @Test
    @DisplayName("Une puce présente une seule fois est trouvée à son indice, premier et dernier compris")
    void presenteUneFois() {
        for (int i = 0; i < 5; i++) {
            assertEquals(i, Recherche.position(lot(), "W12-" + (i + 1)));
        }
    }

    @Test
    @DisplayName("Une puce présente plusieurs fois : l'indice renvoyé est l'un des siens")
    void presentePlusieursFois() {
        List<Puce> puces = List.of(new Puce("W12-1", 3000, 900), new Puce("W12-2", 2800, 1200), new Puce("W12-1", 3010, 905), new Puce("W12-1", 2990, 910));
        int i = Recherche.position(puces, "W12-1");
        assertTrue(i >= 0 && i < puces.size());
        assertEquals("W12-1", puces.get(i).id());
    }

    @Test
    @DisplayName("Une puce absente donne -1, même si un identifiant commence comme le sien")
    void absente() {
        assertEquals(-1, Recherche.position(List.of(), "W12-1"));
        assertEquals(-1, Recherche.position(List.of(new Puce("W12-34", 3000, 900)), "W12-3"));
    }

    @Test
    @DisplayName("Les plus sobres, pour chaque nombre possible, de zéro à toutes")
    void plusSobres() {
        for (int n = 0; n <= 5; n++) {
            verifierPlusSobres(lot(), n);
        }
    }

    @Test
    @DisplayName("Un nombre négatif ou trop grand est refusé")
    void nombreInvalide() {
        assertThrows(IllegalArgumentException.class, () -> Recherche.plusSobres(lot(), -1));
        assertThrows(IllegalArgumentException.class, () -> Recherche.plusSobres(lot(), 6));
    }

    @Test
    @DisplayName("La liste reçue n'est pas modifiée")
    void listeIntacte() {
        List<Puce> puces = lot();
        Recherche.position(puces, "W12-4");
        Recherche.plusSobres(puces, 3);
        assertEquals(lot(), puces);
    }
}
