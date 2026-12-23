package silice;

import java.util.Arrays;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class P8CacheTest {
    private static P8 apres(int... programme) {
        P8 p8 = new P8(programme);
        p8.executer(1000);
        return p8;
    }

    @Test
    void lireEtEcrire() {
        P8 p8 = apres(0x28, 0x09, 0x38, 0xFF, 0x00, 0x00, 0, 0, 0, 0xAB);
        assertEquals(0xAB, p8.registre(2), "LIRE doit prendre l'octet rangé à l'adresse n, pas le nombre n.");
        assertEquals(0xAB, p8.memoire(255), "ECRIRE doit ranger le registre à l'adresse n.");
    }

    @Test
    void lireEtEcrireParRegistre() {
        // r1 = 10, r2 = mémoire[r1], r3 = 200, mémoire[r3] = r2
        P8 p8 = apres(0x14, 0x0A, 0xA9, 0x77, 0x1C, 0xC8, 0xBB, 0x77, 0x00, 0x00, 0x5C);
        assertEquals(0x5C, p8.registre(2), "LIRE_PAR doit lire à l'adresse contenue dans le second registre.");
        assertEquals(0x5C, p8.memoire(200), "ECRIRE_PAR doit écrire à l'adresse contenue dans le second registre.");
        assertEquals(10, p8.registre(1), "LIRE_PAR ne change pas le registre qui donne l'adresse.");
    }

    @Test
    void copierDansLeBonSens() {
        P8 p8 = apres(0x14, 0x05, 0x18, 0x09, 0x46, 0x00, 0x00, 0x00);
        assertEquals(9, p8.registre(1), "COPIER ra, rb doit ranger rb dans ra.");
        assertEquals(9, p8.registre(2), "COPIER ne change pas le registre copié.");
    }

    @Test
    void calculsModulo256() {
        assertEquals(44, apres(0x10, 200, 0x14, 100, 0x51, 0, 0, 0).registre(0), "Une addition qui dépasse 255 reboucle modulo 256.");
        assertEquals(252, apres(0x10, 5, 0x14, 9, 0x61, 0, 0, 0).registre(0), "Une soustraction qui passe sous zéro reboucle modulo 256.");
        assertEquals(0b1000, apres(0x10, 0b1100, 0x14, 0b1010, 0x71, 0, 0, 0).registre(0), "ET doit combiner les deux registres bit par bit.");
    }

    @Test
    void indicateurZero() {
        assertTrue(apres(0x10, 200, 0x14, 56, 0x51, 0, 0, 0).z(), "z décrit le résultat rangé sur 8 bits, donc après le modulo.");
        assertTrue(apres(0x10, 0b0101, 0x14, 0b1010, 0x71, 0, 0, 0).z(), "ET doit mettre z à jour comme les autres calculs.");
        assertFalse(apres(0x60, 0, 0x14, 1, 0x51, 0, 0, 0).z(), "Un calcul au résultat non nul remet z à faux.");
    }

    @Test
    void seulsLesCalculsChangentZ() {
        // z devient vrai, puis on charge, copie, écrit et lit des valeurs non nulles.
        assertTrue(apres(0x60, 0, 0x10, 7, 0x44, 0, 0x30, 100, 0x28, 100, 0xC0, 12, 0, 0).z(), "Seuls AJOUTER, SOUSTRAIRE et ET changent z.");
        assertFalse(apres(0x10, 7, 0x14, 1, 0x51, 0, 0x10, 0, 0, 0).z(), "Charger zéro dans un registre ne change pas z.");
    }

    @Test
    void sauts() {
        assertEquals(3, apres(0x80, 4, 0x10, 1, 0x14, 3, 0, 0).registre(1), "SAUTER doit reprendre l'exécution à l'adresse n.");
        assertEquals(0, apres(0x80, 4, 0x10, 1, 0x14, 3, 0, 0).registre(0), "Une instruction sautée ne doit pas être exécutée.");
        assertEquals(1, apres(0x90, 4, 0x10, 1, 0, 0).registre(0), "SAUTER_ZERO ne saute pas quand z est faux.");
        assertEquals(0, apres(0x64, 0, 0x90, 6, 0x10, 1, 0, 0).registre(0), "SAUTER_ZERO saute quand z est vrai.");
    }

    @Test
    void appelEtRetour() {
        // APPELER 6 ; r1 = 5 ; ARRET ; (6) r0 = 8 ; REVENIR
        P8 p8 = apres(0xC0, 6, 0x14, 5, 0, 0, 0x10, 8, 0xD0, 0);
        assertEquals(8, p8.registre(0), "APPELER doit exécuter le sous-programme à l'adresse n.");
        assertEquals(5, p8.registre(1), "REVENIR doit reprendre juste après l'appel.");
        assertEquals(2, p8.registre(3), "APPELER doit garder dans r3 l'adresse de l'instruction suivante.");
    }

    @Test
    void champsInutilesIgnores() {
        P8 arret = apres(0x0F, 0x7B, 0x10, 1);
        assertTrue(arret.arretee() && arret.registre(0) == 0, "Les bits a, b et le second octet d'un ARRET sont ignorés.");
        assertEquals(9, apres(0x13, 9, 0, 0).registre(0), "Le champ b d'un CHARGER est ignoré.");
        assertEquals(7, apres(0x1C, 0, 0xCF, 6, 0, 0, 0x10, 7, 0xDB, 0xEE).registre(0), "Les champs inutiles d'APPELER et de REVENIR sont ignorés.");
    }

    @Test
    void instructionACheval() {
        // SAUTER 255 ; à l'adresse 255 : CHARGER r1, et son second octet est à l'adresse 0.
        int[] programme = new int[256];
        programme[0] = 0x80;
        programme[1] = 0xFF;
        programme[255] = 0x14;
        P8 p8 = new P8(programme);
        p8.executer(2);
        assertEquals(0x80, p8.registre(1), "Après l'adresse 255 vient l'adresse 0, même au milieu d'une instruction.");
        assertEquals(1, p8.pc(), "pc reboucle modulo 256.");
    }

    @Test
    void programmeQuiSeModifie() {
        // r0 = 0x14 ; ECRIRE r0, [6] ; ECRIRE r0, [7] ; (6) ARRET devient CHARGER r1, 0x14 ; (8) ARRET
        P8 p8 = apres(0x10, 0x14, 0x30, 6, 0x30, 7, 0, 0, 0, 0);
        assertEquals(0x14, p8.registre(1), "Un octet écrit en mémoire peut être exécuté ensuite comme une instruction.");
        assertEquals(10, p8.pc(), "La machine doit exécuter ce que la mémoire contient au moment du tour.");
    }

    @Test
    void limites() {
        P8 boucle = new P8(new int[] {0x80, 0x00});
        assertEquals(0, boucle.executer(0), "Une limite nulle n'exécute rien.");
        assertEquals(5000, boucle.executer(5000), "Une boucle sans fin doit s'arrêter à la limite.");
        assertFalse(boucle.arretee(), "Atteindre la limite n'est pas un arrêt de la machine.");
        assertThrows(IllegalArgumentException.class, () -> boucle.executer(-1), "Une limite négative est refusée.");
    }

    @Test
    void dejaArretee() {
        P8 p8 = apres(0, 0, 0x10, 9);
        assertEquals(0, p8.executer(10), "Une machine arrêtée n'exécute plus rien.");
        assertEquals(0, p8.registre(0), "Une machine arrêtée ne change plus d'état.");
        assertEquals(1, new P8(new int[0]).executer(10), "Un programme vide lit des zéros en mémoire, donc un ARRET.");
    }

    @Test
    void limiteJusteALArret() {
        P8 p8 = new P8(new int[] {0x10, 1, 0, 0});
        assertEquals(1, p8.executer(1), "Le nombre rendu est celui des instructions de cet appel.");
        assertFalse(p8.arretee(), "La machine n'est arrêtée qu'après avoir exécuté l'ARRET.");
        assertEquals(1, p8.executer(1), "L'instruction ARRET compte dans le nombre d'instructions.");
        assertTrue(p8.arretee(), "La machine est arrêtée après avoir exécuté l'ARRET.");
    }

    @Test
    void etatApresInstructionInconnue() {
        P8 p8 = new P8(new int[] {0x64, 0, 0x10, 7, 0xFB, 33});
        var e = assertThrows(InstructionInconnueException.class, () -> p8.executer(10), "Le code F n'est pas une instruction.");
        assertEquals(4, e.adresse(), "L'exception doit donner l'adresse de l'instruction fautive.");
        assertEquals(0xFB, e.octet(), "L'exception doit donner le premier octet complet, pas seulement le code.");
        assertTrue(p8.registre(0) == 7 && p8.registre(2) == 0 && p8.z(), "Une instruction inconnue ne change ni les registres ni z.");
        assertFalse(p8.arretee(), "Une instruction inconnue n'est pas un arrêt.");
    }

    @Test
    void programmesRefuses() {
        assertThrows(IllegalArgumentException.class, () -> new P8(new int[257]), "Un programme plus long que la mémoire est refusé.");
        assertThrows(IllegalArgumentException.class, () -> new P8(new int[] {0, 256}), "Une valeur trop grande pour un octet est refusée.");
        assertThrows(IllegalArgumentException.class, () -> new P8(new int[] {-1}), "Une valeur négative est refusée.");
        int[] plein = new int[256];
        Arrays.fill(plein, 0x40);
        assertEquals(0x40, new P8(plein).memoire(255), "Un programme peut remplir toute la mémoire.");
    }

    @Test
    void programmeCopie() {
        // Un programme court, puis un programme qui remplit toute la mémoire.
        for (int longueur : new int[] {6, 256}) {
            int[] programme = Arrays.copyOf(new int[] {0x10, 1, 0x30, 1, 0, 0}, longueur);
            P8 p8 = new P8(programme);
            programme[1] = 50;
            p8.executer(1);
            assertEquals(1, p8.registre(0), "Modifier le tableau après la construction ne doit rien changer.");
            int[] charge = Arrays.copyOf(new int[] {0x10, 9, 0x30, 5, 0, 0}, longueur);
            new P8(charge).executer(10);
            assertEquals(0, charge[5], "La machine ne doit pas écrire dans le tableau reçu.");
        }
    }
}
