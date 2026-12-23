package silice;

import java.util.Random;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ReglesTest {
    private static final long GRAINE = 2026;
    private static final int ESSAIS = 2000;
    private static final int[] FREQUENCES = {2600, 3000, 3200};
    private static final int[] CONSOMMATIONS = {1500, 5000};

    /** Une feuille tirée au hasard. */
    private static Regle feuille(Random hasard) {
        return switch (hasard.nextInt(4)) {
            case 0 -> new Regle.Constante(hasard.nextBoolean());
            case 1 -> new Regle.FrequenceMin(FREQUENCES[hasard.nextInt(FREQUENCES.length)]);
            case 2 -> new Regle.ConsommationMax(CONSOMMATIONS[hasard.nextInt(CONSOMMATIONS.length)]);
            default -> new Regle.DansCategorie(Categorie.values()[hasard.nextInt(Categorie.values().length)]);
        };
    }

    /** Une règle tirée au hasard, d'au plus « profondeur » étages sous sa racine. */
    private static Regle regle(Random hasard, int profondeur) {
        if (profondeur == 0) {
            return feuille(hasard);
        }
        return switch (hasard.nextInt(4)) {
            case 0 -> feuille(hasard);
            case 1 -> new Regle.Non(regle(hasard, profondeur - 1));
            case 2 -> new Regle.Et(regle(hasard, profondeur - 1), regle(hasard, profondeur - 1));
            default -> new Regle.Ou(regle(hasard, profondeur - 1), regle(hasard, profondeur - 1));
        };
    }

    /** Une puce dont les mesures tombent sur les seuils des règles, ou juste à côté. */
    private static Puce puce(Random hasard) {
        int frequence = FREQUENCES[hasard.nextInt(FREQUENCES.length)] + hasard.nextInt(3) - 1;
        int consommation = CONSOMMATIONS[hasard.nextInt(CONSOMMATIONS.length)] + hasard.nextInt(3) - 1;
        return new Puce("P-1", frequence, consommation);
    }

    private static String contexte(int essai, Regle regle) {
        return "graine " + GRAINE + ", essai " + essai + ", règle " + regle;
    }

    @Test
    @DisplayName("La règle simplifiée accepte les mêmes puces que l'originale")
    void memeSens() {
        Random hasard = new Random(GRAINE);
        for (int essai = 0; essai < ESSAIS; essai++) {
            Regle regle = regle(hasard, 4);
            Regle simple = Regles.simplifier(regle);
            for (int i = 0; i < 10; i++) {
                Puce puce = puce(hasard);
                assertEquals(Regles.accepte(regle, puce), Regles.accepte(simple, puce), contexte(essai, regle) + ", puce " + puce);
            }
        }
    }

    @Test
    @DisplayName("Simplifier deux fois revient à simplifier une fois")
    void idempotence() {
        Random hasard = new Random(GRAINE);
        for (int essai = 0; essai < ESSAIS; essai++) {
            Regle regle = regle(hasard, 4);
            Regle simple = Regles.simplifier(regle);
            assertEquals(simple, Regles.simplifier(simple), contexte(essai, regle));
        }
    }

    @Test
    @DisplayName("Aucun nœud du résultat ne se réécrit encore")
    void plusRienAReecrire() {
        Random hasard = new Random(GRAINE);
        for (int essai = 0; essai < ESSAIS; essai++) {
            Regle regle = regle(hasard, 4);
            assertTrue(estSimple(Regles.simplifier(regle)), contexte(essai, regle));
        }
    }

    private static boolean estSimple(Regle regle) {
        return switch (regle) {
            case Regle.Non(Regle r) -> !(r instanceof Regle.Constante) && !(r instanceof Regle.Non) && estSimple(r);
            case Regle.Et(Regle gauche, Regle droite) -> cotesSimples(gauche, droite);
            case Regle.Ou(Regle gauche, Regle droite) -> cotesSimples(gauche, droite);
            default -> true;
        };
    }

    private static boolean cotesSimples(Regle gauche, Regle droite) {
        return !(gauche instanceof Regle.Constante) && !(droite instanceof Regle.Constante) && !gauche.equals(droite) && estSimple(gauche) && estSimple(droite);
    }
}
