package silice;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class TrisLimitesTest {
    @Test
    void reversedSurUneSeuleCle() {
        List<Puce> lot = List.of(new Puce("W2-b", 3000, 900), new Puce("W2-a", 3000, 900), new Puce("W2-c", 3500, 900));
        List<String> ids = Tris.trier(lot, List.of("frequence desc", "id asc")).stream().map(Puce::id).toList();
        assertEquals(List.of("W2-C", "W2-A", "W2-B"), ids, "desc ne porte que sur sa clé : les identifiants restent croissants.");
    }

    @Test
    void efficaciteDecroissante() {
        List<Puce> lot = List.of(new Puce("W3-1", 3000, 1500), new Puce("W3-2", 3000, 1000), new Puce("W3-3", 2000, 2000));
        List<String> ids = Tris.trier(lot, List.of("efficacite desc")).stream().map(Puce::id).toList();
        assertEquals(List.of("W3-2", "W3-1", "W3-3"), ids, "L'efficacité se compare en nombre à virgule.");
    }

    @Test
    void efficacitesProches() {
        List<Puce> lot = List.of(new Puce("W7-a", 3000, 1300), new Puce("W7-b", 3001, 1300));
        List<String> ids = Tris.trier(lot, List.of("efficacite desc", "id")).stream().map(Puce::id).toList();
        assertEquals(List.of("W7-B", "W7-A"), ids, "Deux efficacités qui diffèrent de moins de 1 MHz par watt restent distinctes.");
    }

    @Test
    void espacesToleres() {
        List<Puce> lot = List.of(new Puce("W4-1", 2000, 900), new Puce("W4-2", 3000, 900));
        assertEquals("W4-2", Tris.trier(lot, List.of("  frequence   desc ")).get(0).id(), "Les espaces autour et entre les mots sont tolérés.");
    }

    @Test
    void erreursDesLaConstruction() {
        var vide = assertThrows(IllegalArgumentException.class, () -> Tris.comparateur(List.of()), "Une description vide est refusée.");
        assertEquals("aucune clé de tri", vide.getMessage(), "Le message dit qu'il n'y a aucune clé.");
        var sens = assertThrows(IllegalArgumentException.class, () -> Tris.comparateur(List.of("id", "frequence haut")), "Un sens inconnu est refusé.");
        assertEquals("sens inconnu : haut", sens.getMessage(), "Le message nomme le sens refusé.");
        assertThrows(IllegalArgumentException.class, () -> Tris.trier(List.of(), List.of("vitesse")), "L'erreur est signalée même sans rien à trier.");
    }

    @Test
    void listeRecueIntacte() {
        List<Puce> lot = new ArrayList<>(List.of(new Puce("W5-2", 2000, 900), new Puce("W5-1", 3000, 900)));
        List<Puce> triees = Tris.trier(lot, List.of("id"));
        assertEquals("W5-2", lot.get(0).id(), "La liste reçue n'est pas modifiée.");
        assertEquals("W5-1", triees.get(0).id(), "La liste renvoyée est triée.");
        assertDoesNotThrow(() -> Tris.trier(List.copyOf(lot), List.of("id")), "Une liste non modifiable est acceptée.");
    }

    @Test
    void troisCles() {
        List<Puce> lot = List.of(new Puce("W6-3", 3000, 900), new Puce("W6-1", 3000, 1200), new Puce("W6-2", 3000, 900));
        List<String> ids = Tris.trier(lot, List.of("frequence", "consommation desc", "id desc")).stream().map(Puce::id).toList();
        assertEquals(List.of("W6-1", "W6-3", "W6-2"), ids, "Chaque clé départage les égalités de la précédente.");
    }
}
