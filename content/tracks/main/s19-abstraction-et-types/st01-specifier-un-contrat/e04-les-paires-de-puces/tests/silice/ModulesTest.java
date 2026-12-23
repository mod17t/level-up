package silice;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ModulesTest {
    @Test
    @DisplayName("Deux puces proches forment une paire, dans un ordre ou dans l'autre")
    void deuxPuces() {
        Puce a = new Puce("W30-1", 3000, 1200);
        Puce b = new Puce("W30-2", 3080, 1100);
        Appariement r = Modules.apparier(List.of(a, b), 100);
        assertEquals(1, r.paires().size());
        Paire paire = r.paires().get(0);
        assertEquals(Set.of(a, b), Set.of(paire.a(), paire.b()));
        assertEquals(0, r.seules().size());
    }

    @Test
    @DisplayName("Deux puces trop éloignées restent seules")
    void tropEloignees() {
        Puce a = new Puce("W30-1", 2000, 1200);
        Puce b = new Puce("W30-2", 3000, 1100);
        Appariement r = Modules.apparier(List.of(a, b), 100);
        assertEquals(0, r.paires().size());
        assertEquals(Set.of(a, b), new HashSet<>(r.seules()));
    }

    @Test
    @DisplayName("Trois puces proches : une paire, une puce seule, n'importe laquelle")
    void troisPuces() {
        List<Puce> puces = List.of(new Puce("W30-1", 3000, 1200), new Puce("W30-2", 3010, 1100), new Puce("W30-3", 3020, 1300));
        Appariement r = Modules.apparier(puces, 100);
        assertEquals(1, r.paires().size());
        assertEquals(1, r.seules().size());
        Paire paire = r.paires().get(0);
        assertEquals(new HashSet<>(puces), Set.of(paire.a(), paire.b(), r.seules().get(0)));
    }

    @Test
    @DisplayName("Une puce en double est refusée")
    void doublon() {
        List<Puce> puces = List.of(new Puce("W30-1", 3000, 1200), new Puce("w30-1", 2000, 1100));
        var e = assertThrows(IllegalArgumentException.class, () -> Modules.apparier(puces, 100));
        assertEquals("puce en double : W30-1", e.getMessage());
    }
}
