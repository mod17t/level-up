package silice;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class JournalLimitesTest {
    @Test
    void espacesEtLignesVides() {
        String resume = Journal.resumer(List.of(" W1-1 ; OK ; 3000 ", "", "   ", "W1-2;KO;2500"));
        assertEquals("lignes : 2, bonnes : 1, rejetées : 1, invalides : 0, fréquence moyenne des bonnes : 3000.0 MHz", resume,
            "Les espaces autour des champs sont tolérés, les lignes vides ignorées.");
    }

    @Test
    void verdictsStricts() {
        String resume = Journal.resumer(List.of("W2-1;ok;3000", "W2-2;OUI;3000", "W2-3;OK;3000"));
        assertEquals("lignes : 3, bonnes : 1, rejetées : 0, invalides : 2, fréquence moyenne des bonnes : 3000.0 MHz", resume,
            "Seuls OK et KO, en majuscules, sont des verdicts valides.");
    }

    @Test
    void frequencesImpossibles() {
        String resume = Journal.resumer(List.of("W3-1;OK;0", "W3-2;OK;-5", "W3-3;OK;3 000", "W3-4;KO;", "W3-5;OK;3125.5"));
        assertEquals("lignes : 5, bonnes : 0, rejetées : 0, invalides : 5, fréquence moyenne des bonnes : aucune", resume,
            "Une fréquence nulle, négative, vide ou non entière rend la ligne invalide.");
    }

    @Test
    void champsEnTropOuIdentifiantVide() {
        String resume = Journal.resumer(List.of("W4-1;OK;3000;bis", " ;OK;3000", "W4-3;KO;2800"));
        assertEquals("lignes : 3, bonnes : 0, rejetées : 1, invalides : 2, fréquence moyenne des bonnes : aucune", resume,
            "Une ligne doit avoir exactement trois champs et un identifiant.");
    }

    @Test
    void champVideEnFinDeLigne() {
        String resume = Journal.resumer(List.of("W6-1;OK;3000;", "W6-2;KO;2900"));
        assertEquals("lignes : 2, bonnes : 0, rejetées : 1, invalides : 1, fréquence moyenne des bonnes : aucune", resume,
            "Un point-virgule final ajoute un quatrième champ, même vide : la ligne n'a plus exactement trois champs.");
    }

    @Test
    void moyenneArrondieAuDixieme() {
        String resume = Journal.resumer(List.of("W5-1;OK;3000", "W5-2;OK;3001", "W5-3;OK;3001"));
        assertEquals("lignes : 3, bonnes : 3, rejetées : 0, invalides : 0, fréquence moyenne des bonnes : 3000.7 MHz", resume,
            "La moyenne est décimale, avec un chiffre après le point.");
    }
}
