package silice;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PlanningTest {
    private static Planning matin() {
        Planning planning = new Planning();
        planning.reserver(new Creneau(600, 660));
        planning.reserver(new Creneau(480, 540));
        planning.reserver(new Creneau(720, 780));
        return planning;
    }

    @Test
    @DisplayName("L'invariant accepte des créneaux qui se touchent, refuse un chevauchement")
    void invariant() {
        assertTrue(Planning.invariantRespecte(List.of(new Creneau(480, 540), new Creneau(540, 600))));
        assertFalse(Planning.invariantRespecte(List.of(new Creneau(480, 550), new Creneau(540, 600))));
    }

    @Test
    @DisplayName("Annuler retire le créneau, et dit s'il était réservé")
    void annuler() {
        Planning planning = matin();
        assertTrue(planning.annuler(new Creneau(600, 660)));
        assertFalse(planning.annuler(new Creneau(600, 660)));
        assertEquals(List.of(new Creneau(480, 540), new Creneau(720, 780)), planning.creneaux());
    }

    @Test
    @DisplayName("Changer la fin d'un créneau, jusqu'à toucher le suivant")
    void changerFin() {
        Planning planning = matin();
        planning.changerFin(new Creneau(480, 540), 600);
        assertEquals(List.of(new Creneau(480, 600), new Creneau(600, 660), new Creneau(720, 780)), planning.creneaux());
    }

    @Test
    @DisplayName("Une fin qui mord sur le créneau suivant est refusée")
    void changerFinOccupe() {
        Planning planning = matin();
        var e = assertThrows(IllegalStateException.class, () -> planning.changerFin(new Creneau(480, 540), 601));
        assertEquals("créneau occupé : 600-660", e.getMessage());
    }

    @Test
    @DisplayName("Le premier créneau libre est cherché depuis minuit")
    void premierLibre() {
        Planning planning = new Planning();
        planning.reserver(new Creneau(0, 480));
        planning.reserver(new Creneau(500, 560));
        assertEquals(Optional.of(new Creneau(480, 500)), planning.premierLibre(20));
        assertEquals(Optional.of(new Creneau(560, 590)), planning.premierLibre(30));
    }
}
