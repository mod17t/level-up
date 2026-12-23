package silice;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class TriDesPucesCacheTest {
    private static List<String> saines(int n) {
        List<String> lignes = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            lignes.add("W9-" + i + ";2700;1000;60");
        }
        return lignes;
    }

    @Test
    void derniereMesureCompte() throws JournalIllisibleException {
        Rapport r = TriDesPuces.trier(List.of("W3-1;3400;1000;60", "w3-1 ;2000;1000;60", "W3-2;2700;1000;60", "W3-2;3500;1000;99"), 85);
        assertEquals(List.of("W3-1"), r.parCategorie().get(Categorie.ECO), "La dernière mesure d'une puce re-testée remplace la précédente.");
        assertEquals(List.of("W3-2"), r.parCategorie().get(Categorie.REBUT), "Même quand la dernière mesure est moins bonne.");
        assertEquals(50.0, r.rendement(), 1e-9, "Le rendement porte sur les puces distinctes, pas sur les lignes.");
    }

    @Test
    void mesureInvalideNeRemplacePas() throws JournalIllisibleException {
        List<String> lignes = saines(9);
        lignes.add(0, "W3-5;3400;1000;60");
        lignes.add("W3-5;-1;1000;60");
        Rapport r = TriDesPuces.trier(lignes, 85);
        assertEquals(List.of("W3-5"), r.parCategorie().get(Categorie.PREMIUM), "Une mesure invalide ne remplace pas la dernière mesure valide.");
        assertEquals(List.of(11), r.lignesInvalides(), "La mesure invalide est signalée.");
    }

    @Test
    void seuilDeDixPourCent() throws JournalIllisibleException {
        List<String> lignes = saines(9);
        lignes.add("illisible");
        Rapport r = TriDesPuces.trier(lignes, 85);
        assertEquals(List.of(10), r.lignesInvalides(), "1 ligne invalide sur 10 (10 % pile) est encore acceptée.");
        lignes.add("encore illisible");
        lignes.add("W9-50;2700;1000;60");
        var e = assertThrows(JournalIllisibleException.class, () -> TriDesPuces.trier(lignes, 85), "2 lignes invalides sur 12, c'est plus de 10 %.");
        assertEquals(2, e.invalides(), "L'exception compte les lignes invalides.");
        assertEquals(12, e.lignes(), "L'exception compte les lignes non vides.");
    }

    @Test
    void lignesVidesNumeroteesMaisIgnorees() throws JournalIllisibleException {
        List<String> lignes = new ArrayList<>(List.of("", "   "));
        lignes.addAll(saines(9));
        lignes.add("W4-1;3000;1000");
        Rapport r = TriDesPuces.trier(lignes, 85);
        assertEquals(List.of(12), r.lignesInvalides(), "Les lignes vides comptent dans la numérotation, pas dans le seuil.");
    }

    @Test
    void temperatureLimite() throws JournalIllisibleException {
        Rapport r = TriDesPuces.trier(List.of("W5-1;3400;1000;85", "W5-2;3400;1000;86"), 85);
        assertEquals(List.of("W5-1"), r.parCategorie().get(Categorie.PREMIUM), "La température maximale pile est acceptée.");
        assertEquals(List.of("W5-2"), r.parCategorie().get(Categorie.REBUT), "Au-delà, la puce est au rebut.");
    }

    @Test
    void podiumDepartage() throws JournalIllisibleException {
        Rapport r = TriDesPuces.trier(List.of(
            "W6-d;3300;1400;60", "W6-c;3600;1500;60", "W6-b;3300;1200;60", "W6-a;3300;1200;60", "W6-e;3600;5100;60", "W6-f;3250;1000;90"), 85);
        assertEquals(List.of("W6-C", "W6-A", "W6-B"), r.podium(), "Fréquence décroissante, puis consommation croissante, puis identifiant ; seules les PREMIUM comptent.");
    }

    @Test
    void champsAvecEspacesEtChampsEnTrop() throws JournalIllisibleException {
        List<String> lignes = saines(9);
        lignes.add(" w7-1 ; 3300 ; 1000 ; 60 ");
        lignes.add("W7-2;3300;1000;60;bis");
        Rapport r = TriDesPuces.trier(lignes, 85);
        assertEquals(List.of("W7-1"), r.parCategorie().get(Categorie.PREMIUM), "Les espaces autour des champs sont tolérés, l'identifiant est normalisé.");
        assertEquals(List.of(11), r.lignesInvalides(), "Une ligne à cinq champs est invalide.");
    }

    @Test
    void temperatureNonEntiere() throws JournalIllisibleException {
        List<String> lignes = saines(9);
        lignes.add("W8-1;3300;1000;71.5");
        assertEquals(List.of(10), TriDesPuces.trier(lignes, 85).lignesInvalides(), "Une température non entière rend la ligne invalide.");
    }

    @Test
    void journalVide() throws JournalIllisibleException {
        Rapport r = TriDesPuces.trier(List.of("", " "), 85);
        assertEquals(0.0, r.rendement(), 1e-9, "Sans puce, le rendement vaut 0.");
        assertEquals(4, r.parCategorie().size(), "Les quatre catégories figurent même sans puce.");
        assertEquals(List.of(), r.podium(), "Sans puce PREMIUM, le podium est vide.");
    }

    @Test
    void ordreDesCategoriesEtRapportFige() throws JournalIllisibleException {
        Rapport r = TriDesPuces.trier(saines(3), 85);
        assertEquals(List.of(Categorie.PREMIUM, Categorie.STANDARD, Categorie.ECO, Categorie.REBUT), new ArrayList<>(r.parCategorie().keySet()), "Les catégories suivent l'ordre de l'enum.");
        assertEquals(List.of("W9-0", "W9-1", "W9-2"), r.parCategorie().get(Categorie.STANDARD), "Les identifiants sont triés.");
        assertThrows(UnsupportedOperationException.class, () -> r.parCategorie().get(Categorie.STANDARD).add("X"), "Les listes du rapport ne sont pas modifiables.");
        assertThrows(UnsupportedOperationException.class, () -> r.parCategorie().put(Categorie.ECO, List.of()), "La map du rapport n'est pas modifiable.");
        assertThrows(UnsupportedOperationException.class, () -> r.podium().add("X"), "Le podium n'est pas modifiable.");
        assertThrows(UnsupportedOperationException.class, () -> r.lignesInvalides().add(1), "Les lignes invalides ne sont pas modifiables.");
    }

    @Test
    void rendementArrondi() throws JournalIllisibleException {
        Rapport r = TriDesPuces.trier(List.of("W10-1;2700;1000;60", "W10-2;2700;1000;60", "W10-3;2700;1000;99"), 85);
        assertEquals(66.7, r.rendement(), 1e-9, "Le rendement est arrondi au dixième.");
    }

    @Test
    void grandJournal() throws JournalIllisibleException {
        List<String> lignes = new ArrayList<>();
        for (int i = 0; i < 300_000; i++) {
            lignes.add("W11-" + i + ";" + (1500 + i % 2500) + ";" + (800 + i % 900) + ";" + (55 + i % 40));
        }
        long debut = System.nanoTime();
        Rapport r = TriDesPuces.trier(lignes, 85);
        long ms = (System.nanoTime() - debut) / 1_000_000;
        int total = r.parCategorie().values().stream().mapToInt(List::size).sum();
        assertEquals(300_000, total, "Chaque puce est classée une fois.");
        assertEquals(3, r.podium().size(), "Le podium a trois puces.");
        assertTrue(ms < 3000, "300 000 lignes doivent être triées en moins de trois secondes.");
    }
}
