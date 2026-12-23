package silice;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class EtalonnageReglesTest {
    private static final Function<Double, Double> PLUS_UN = x -> x + 1;
    private static final Function<Double, Double> TRIPLE = x -> 3 * x;
    private static final Function<Double, Double> CARRE = x -> x * x;

    @Test
    void parametreFixeEnPremier() {
        Function<Double, Double> correction = Etalonnage.fixer((a, b) -> 10 * a + b, 2);
        assertEquals(27.0, correction.apply(7.0), 1e-9, "Le paramètre fixé est le premier nombre de la formule, la mesure le second.");
        Function<Double, Double> autre = Etalonnage.fixer((a, b) -> 10 * a + b, 5);
        assertEquals(51.0, autre.apply(1.0), 1e-9, "Chaque correction fabriquée garde son propre paramètre.");
        assertEquals(21.0, correction.apply(1.0), 1e-9, "Une seconde fabrication ne change pas la première correction.");
    }

    @Test
    void conditionFausse() {
        List<Double> recues = new ArrayList<>();
        Function<Double, Double> espionne = x -> {
            recues.add(x);
            return 0.0;
        };
        Function<Double, Double> correction = Etalonnage.si(x -> x > 100, espionne);
        assertEquals(100.0, correction.apply(100.0), 1e-9, "Quand la condition est fausse, la mesure sort inchangée.");
        assertEquals(List.of(), recues, "Quand la condition est fausse, la correction n'est pas appelée.");
        assertEquals(0.0, correction.apply(101.0), 1e-9, "Quand la condition est vraie, la correction agit.");
    }

    @Test
    void conditionAuMilieuDeLaChaine() {
        Function<Double, Double> chaine = Etalonnage.enchainer(List.of(TRIPLE, Etalonnage.si(x -> x > 10, PLUS_UN)));
        assertEquals(13.0, chaine.apply(4.0), 1e-9, "La condition porte sur la mesure déjà corrigée, pas sur la mesure brute.");
        assertEquals(9.0, chaine.apply(3.0), 1e-9, "La condition est réévaluée pour chaque mesure.");
    }

    @Test
    void ordreDeTroisCorrections() {
        assertEquals(144.0, Etalonnage.enchainer(List.of(PLUS_UN, TRIPLE, CARRE)).apply(3.0), 1e-9, "La première correction de la liste agit en premier.");
        assertEquals(28.0, Etalonnage.enchainer(List.of(CARRE, TRIPLE, PLUS_UN)).apply(3.0), 1e-9, "Changer l'ordre de la liste change l'ordre d'application.");
    }

    @Test
    void chaineVide() {
        assertEquals(42.5, Etalonnage.enchainer(List.of()).apply(42.5), 1e-9, "Une chaîne vide ne change rien.");
        assertEquals(List.of(42.5), Etalonnage.etapes(List.of(), 42.5), "Sans correction, la seule étape est la valeur de départ.");
        assertEquals(42.5, Etalonnage.repeter(0, TRIPLE).apply(42.5), 1e-9, "Répéter zéro fois ne change rien.");
    }

    @Test
    void listeModifieeApresCoup() {
        List<Function<Double, Double>> corrections = new ArrayList<>(List.of(PLUS_UN, TRIPLE));
        Function<Double, Double> chaine = Etalonnage.enchainer(corrections);
        assertEquals(2, corrections.size(), "La liste reçue n'est pas modifiée.");
        corrections.add(CARRE);
        corrections.set(0, TRIPLE);
        assertEquals(9.0, chaine.apply(2.0), 1e-9, "Modifier la liste après la fabrication ne change pas la chaîne.");
        corrections.clear();
        assertEquals(9.0, chaine.apply(2.0), 1e-9, "La chaîne reste la même quand la liste est vidée.");
    }

    @Test
    void reutilisable() {
        Function<Double, Double> chaine = Etalonnage.enchainer(List.of(PLUS_UN, TRIPLE));
        Function<Double, Double> trois = Etalonnage.repeter(3, PLUS_UN);
        for (int i = 0; i < 3; i++) {
            assertEquals(6.0, chaine.apply(1.0), 1e-9, "Une chaîne donne le même résultat à chaque appel.");
            assertEquals(4.0, trois.apply(1.0), 1e-9, "Une répétition donne le même résultat à chaque appel.");
        }
        assertEquals(18.0, chaine.apply(5.0), 1e-9, "Une mesure ne dépend pas des mesures précédentes.");
    }

    @Test
    void repetitions() {
        assertEquals(6.0, Etalonnage.repeter(1, TRIPLE).apply(2.0), 1e-9, "Répéter une fois, c'est appliquer la correction.");
        assertEquals(256.0, Etalonnage.repeter(3, CARRE).apply(2.0), 1e-9, "Chaque répétition part du résultat de la précédente.");
        var e = assertThrows(IllegalArgumentException.class, () -> Etalonnage.repeter(-2, TRIPLE), "Un nombre négatif est refusé dès la fabrication.");
        assertEquals("nombre de répétitions invalide : -2", e.getMessage(), "Le message affiche le nombre refusé.");
    }

    @Test
    void toutesLesEtapes() {
        assertEquals(List.of(2.0, 3.0, 9.0, 81.0), Etalonnage.etapes(List.of(PLUS_UN, TRIPLE, CARRE), 2.0), "Chaque étape part du résultat de la précédente, valeur de départ comprise.");
        assertEquals(List.of(5.0, 5.0, 6.0), Etalonnage.etapes(List.of(Etalonnage.si(x -> x > 9, TRIPLE), PLUS_UN), 5.0), "Une correction sans effet compte comme une étape.");
        List<Function<Double, Double>> corrections = new ArrayList<>(List.of(PLUS_UN));
        Etalonnage.etapes(corrections, 1.0);
        assertEquals(1, corrections.size(), "Suivre les étapes ne modifie pas la liste des corrections.");
    }
}
