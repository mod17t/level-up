package silice;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class TriDesPucesTest {
    @Test
    @DisplayName("Une petite plaquette triée")
    void petitePlaquette() throws JournalIllisibleException {
        Rapport r = TriDesPuces.trier(List.of(
            "W12-0342;3250;1400;71",
            "W12-0343;2700;1100;68",
            "W12-0344;3400;1500;92",
            "W12-0345;1900;900;60",
            "W12-0346;3300;1200;70"), 85);
        assertEquals(Map.of(
            Categorie.PREMIUM, List.of("W12-0342", "W12-0346"),
            Categorie.STANDARD, List.of("W12-0343"),
            Categorie.ECO, List.of("W12-0345"),
            Categorie.REBUT, List.of("W12-0344")), r.parCategorie());
        assertEquals(List.of("W12-0346", "W12-0342"), r.podium());
        assertEquals(80.0, r.rendement(), 1e-9);
        assertEquals(List.of(), r.lignesInvalides());
    }

    @Test
    @DisplayName("Une ligne invalide est signalée par son numéro")
    void ligneInvalide() throws JournalIllisibleException {
        List<String> lignes = new java.util.ArrayList<>();
        for (int i = 1; i <= 10; i++) {
            lignes.add("W1-" + i + ";3000;1000;60");
        }
        lignes.add(3, "W1-99;trois mille;1000;60");
        Rapport r = TriDesPuces.trier(lignes, 85);
        assertEquals(List.of(4), r.lignesInvalides());
        assertEquals(10, r.parCategorie().get(Categorie.STANDARD).size());
    }

    @Test
    @DisplayName("Un journal trop abîmé est refusé")
    void journalIllisible() {
        var e = assertThrows(JournalIllisibleException.class, () -> TriDesPuces.trier(List.of("W2-1;3000;1000;60", "W2-2;3000"), 85));
        assertEquals(1, e.invalides());
        assertEquals(2, e.lignes());
    }
}
