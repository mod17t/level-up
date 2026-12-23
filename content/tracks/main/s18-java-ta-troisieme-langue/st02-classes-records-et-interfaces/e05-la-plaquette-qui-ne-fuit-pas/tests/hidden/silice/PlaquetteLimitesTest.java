package silice;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PlaquetteLimitesTest {
    @Test
    void listeNonModifiable() {
        var plaquette = new Plaquette("W20", 2);
        plaquette.ajouter(new Puce("W20-1", 3400, 1200));
        List<Puce> puces = plaquette.puces();
        assertThrows(UnsupportedOperationException.class, () -> puces.add(new Puce("W20-9", 3400, 1200)), "La liste renvoyée refuse les ajouts.");
        assertThrows(UnsupportedOperationException.class, () -> puces.clear(), "La liste renvoyée refuse les retraits.");
        assertEquals(1, plaquette.puces().size(), "La plaquette n'a pas changé.");
    }

    @Test
    void listeDetacheeDesAjoutsSuivants() {
        var plaquette = new Plaquette("W21", 3);
        plaquette.ajouter(new Puce("W21-1", 3400, 1200));
        List<Puce> avant = plaquette.puces();
        plaquette.ajouter(new Puce("W21-2", 3400, 1200));
        assertEquals(1, avant.size(), "Une liste obtenue avant un ajout ne change pas ensuite.");
        assertEquals(2, plaquette.puces().size(), "La plaquette a bien ses deux puces.");
    }

    @Test
    void constructeurDefensif() {
        var reference = assertThrows(IllegalArgumentException.class, () -> new Plaquette(" ", 3), "Une référence vide est refusée.");
        assertEquals("référence vide", reference.getMessage(), "Le message dit que la référence est vide.");
        assertThrows(IllegalArgumentException.class, () -> new Plaquette(null, 3), "Une référence null est refusée.");
        var capacite = assertThrows(IllegalArgumentException.class, () -> new Plaquette("W22", 0), "Une capacité nulle est refusée.");
        assertEquals("capacité invalide : 0", capacite.getMessage(), "Le message nomme la capacité refusée.");
    }

    @Test
    void doublonAvantPlein() {
        var plaquette = new Plaquette("W23", 1);
        plaquette.ajouter(new Puce("W23-1", 3400, 1200));
        var e = assertThrows(IllegalArgumentException.class, () -> plaquette.ajouter(new Puce("W23-1", 2000, 900)), "Le doublon est vérifié avant la capacité.");
        assertEquals("puce en double : W23-1", e.getMessage(), "Le doublon est signalé même sur une plaquette pleine.");
    }

    @Test
    void accesseurs() {
        var plaquette = new Plaquette("W24", 12);
        assertEquals("W24", plaquette.reference(), "La référence est celle du constructeur.");
        assertEquals(12, plaquette.capacite(), "La capacité est celle du constructeur.");
    }

    @Test
    void ajoutApresRefus() {
        var plaquette = new Plaquette("W25", 2);
        plaquette.ajouter(new Puce("W25-1", 3400, 1200));
        assertThrows(IllegalArgumentException.class, () -> plaquette.ajouter(new Puce("W25-1", 3400, 1200)), "Le doublon est refusé.");
        plaquette.ajouter(new Puce("W25-2", 2700, 1200));
        assertEquals(2, plaquette.puces().size(), "Un refus ne consomme pas de place sur la plaquette.");
    }
}
