package silice;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PortesCacheTest {
    private static final boolean[] VALEURS = {false, true};

    @Test
    void selecteurSurToutesLesEntrees() {
        for (boolean a : VALEURS) {
            for (boolean b : VALEURS) {
                assertEquals(a, Portes.selecteur(false, a, b), "Quand le choix vaut false, le sélecteur recopie a, quelle que soit la valeur de b.");
                assertEquals(b, Portes.selecteur(true, a, b), "Quand le choix vaut true, le sélecteur recopie b, quelle que soit la valeur de a.");
            }
        }
    }

    @Test
    void cablageDeNon() {
        assertEquals(Cablage.CORRECT, Cablage.controler(1, e -> Portes.non(e[0])), "La méthode non doit être faite seulement de fils et de portes NON-ET.");
    }

    @Test
    void cablageDeEtEtOu() {
        assertEquals(Cablage.CORRECT, Cablage.controler(2, e -> Portes.et(e[0], e[1])), "La méthode et doit être faite seulement de fils et de portes NON-ET.");
        assertEquals(Cablage.CORRECT, Cablage.controler(2, e -> Portes.ou(e[0], e[1])), "La méthode ou doit être faite seulement de fils et de portes NON-ET.");
    }

    @Test
    void cablageDeOuExclusif() {
        assertEquals(Cablage.CORRECT, Cablage.controler(2, e -> Portes.ouExclusif(e[0], e[1])), "La méthode ouExclusif doit être faite seulement de fils et de portes NON-ET.");
    }

    @Test
    void cablageDuSelecteur() {
        assertEquals(Cablage.CORRECT, Cablage.controler(3, e -> Portes.selecteur(e[0], e[1], e[2])), "Le sélecteur doit être fait seulement de fils et de portes NON-ET : ni if, ni opérateur logique.");
    }
}
