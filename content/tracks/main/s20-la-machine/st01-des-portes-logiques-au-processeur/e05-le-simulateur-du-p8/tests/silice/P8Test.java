package silice;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class P8Test {
    private static final int[] SOMME = {
        0x14, 0x14, 0x18, 0x03, 0xAD, 0x00, 0x53, 0x00, 0x1C, 0x01, 0x57, 0x00,
        0x6B, 0x00, 0x90, 0x12, 0x80, 0x04, 0x00, 0x00, 0x05, 0x07, 0x1E,
    };

    @Test
    @DisplayName("Le programme est chargé à l'adresse 0, le reste vaut zéro")
    void chargement() {
        P8 p8 = new P8(new int[] {0x14, 0xC8});
        assertEquals(0x14, p8.memoire(0), "mémoire à l'adresse 0");
        assertEquals(0xC8, p8.memoire(1), "mémoire à l'adresse 1");
        assertEquals(0, p8.memoire(2), "mémoire à l'adresse 2");
        assertEquals(0, p8.pc(), "pc au départ");
        assertFalse(p8.arretee(), "la machine n'est pas arrêtée au départ");
    }

    @Test
    @DisplayName("CHARGER r1, 200 puis ARRET")
    void premierProgramme() {
        P8 p8 = new P8(new int[] {0x14, 0xC8, 0x00, 0x00});
        assertEquals(2, p8.executer(10), "nombre d'instructions exécutées");
        assertEquals(200, p8.registre(1), "r1");
        assertEquals(4, p8.pc(), "pc après ARRET");
        assertTrue(p8.arretee(), "la machine est arrêtée");
    }

    @Test
    @DisplayName("Le programme de l'énoncé : la somme de 5, 7 et 30")
    void somme() {
        P8 p8 = new P8(SOMME);
        assertEquals(23, p8.executer(1000), "nombre d'instructions exécutées");
        assertEquals(42, p8.registre(0), "r0");
        assertTrue(p8.z(), "z, après la dernière soustraction");
    }

    @Test
    @DisplayName("Une limite trop courte suspend le programme, un autre appel le reprend")
    void limite() {
        P8 p8 = new P8(SOMME);
        assertEquals(4, p8.executer(4), "premier appel, limite 4");
        assertFalse(p8.arretee(), "après 4 tours");
        assertEquals(5, p8.registre(0), "r0 après 4 tours");
        assertEquals(19, p8.executer(1000), "second appel");
        assertEquals(42, p8.registre(0), "r0 à la fin");
    }

    @Test
    @DisplayName("Une instruction inconnue lève l'exception fournie")
    void inconnue() {
        P8 p8 = new P8(new int[] {0x10, 0x07, 0xE4, 0x00});
        var e = assertThrows(InstructionInconnueException.class, () -> p8.executer(10));
        assertEquals(2, e.adresse(), "adresse de l'instruction fautive");
        assertEquals(0xE4, e.octet(), "premier octet de l'instruction fautive");
    }
}
