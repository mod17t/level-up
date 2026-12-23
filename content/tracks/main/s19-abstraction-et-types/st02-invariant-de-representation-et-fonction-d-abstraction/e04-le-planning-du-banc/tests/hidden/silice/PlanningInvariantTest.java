package silice;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PlanningInvariantTest {
    private static Creneau de(int debut, int fin) {
        return new Creneau(debut, fin);
    }

    @Test
    void invariantSurPetitesListes() {
        assertTrue(Planning.invariantRespecte(List.of()), "Une liste vide est un état permis.");
        assertTrue(Planning.invariantRespecte(List.of(de(10, 20))), "Une liste d'un seul créneau est un état permis.");
        assertTrue(Planning.invariantRespecte(List.of(de(10, 20), de(20, 30), de(50, 60))), "Des créneaux rangés, dont deux se touchent, forment un état permis.");
    }

    @Test
    void invariantViole() {
        assertFalse(Planning.invariantRespecte(List.of(de(50, 60), de(10, 20))), "Des créneaux disjoints mais mal rangés ne sont pas un état permis.");
        assertFalse(Planning.invariantRespecte(List.of(de(10, 20), de(30, 40), de(39, 50))), "Un chevauchement à la fin de la liste doit être vu.");
        assertFalse(Planning.invariantRespecte(List.of(de(10, 100), de(20, 30))), "Un créneau contenu dans le précédent est un chevauchement.");
        assertFalse(Planning.invariantRespecte(List.of(de(10, 20), de(10, 20))), "Le même créneau deux fois est un chevauchement.");
    }

    @Test
    void invariantSansModifier() {
        List<Creneau> liste = new ArrayList<>(List.of(de(50, 60), de(10, 20)));
        Planning.invariantRespecte(liste);
        assertEquals(List.of(de(50, 60), de(10, 20)), liste, "Vérifier l'invariant ne doit pas changer la liste.");
    }

    @Test
    void annulerExactement() {
        Planning planning = new Planning();
        planning.reserver(de(480, 540));
        assertFalse(planning.annuler(de(480, 530)), "Seul un créneau réservé à l'identique peut être annulé.");
        assertEquals(List.of(de(480, 540)), planning.creneaux(), "Une annulation sans effet ne change pas le planning.");
    }

    @Test
    void changerFinRefuse() {
        Planning planning = new Planning();
        planning.reserver(de(480, 540));
        planning.reserver(de(600, 660));
        var inconnu = assertThrows(IllegalArgumentException.class, () -> planning.changerFin(de(480, 541), 560), "Un créneau qui n'est pas réservé ne peut pas être changé.");
        assertEquals("créneau inconnu : 480-541", inconnu.getMessage(), "Le message du créneau inconnu n'est pas celui de l'énoncé.");
        assertThrows(IllegalArgumentException.class, () -> planning.changerFin(de(480, 540), 480), "Une fin qui rend le créneau vide est refusée.");
        assertThrows(IllegalArgumentException.class, () -> planning.changerFin(de(600, 660), 1441), "Une fin au-delà de la journée est refusée.");
        assertThrows(IllegalStateException.class, () -> planning.changerFin(de(480, 540), 700), "Une fin qui recouvre tout le créneau suivant est refusée.");
        assertEquals(List.of(de(480, 540), de(600, 660)), planning.creneaux(), "Après un refus, le planning doit être exactement comme avant.");
    }

    @Test
    void raccourcirOuFinirLaJournee() {
        Planning planning = new Planning();
        planning.reserver(de(480, 540));
        planning.reserver(de(600, 660));
        planning.changerFin(de(480, 540), 500);
        planning.changerFin(de(600, 660), 1440);
        assertEquals(List.of(de(480, 500), de(600, 1440)), planning.creneaux(), "On peut raccourcir un créneau, ou l'étendre jusqu'à la fin de la journée.");
    }

    @Test
    void premierLibreAuxBornes() {
        assertEquals(Optional.of(de(0, 1440)), new Planning().premierLibre(1440), "Un planning vide a toute la journée de libre.");
        Planning planning = new Planning();
        planning.reserver(de(30, 1400));
        assertEquals(Optional.of(de(0, 30)), planning.premierLibre(30), "Le temps libre avant la première réservation compte, même s'il est pris en entier.");
        assertEquals(Optional.of(de(1400, 1440)), planning.premierLibre(40), "Le temps libre après la dernière réservation compte, jusqu'à la fin de la journée.");
        assertEquals(Optional.empty(), planning.premierLibre(41), "Aucun créneau libre n'est assez long : la réponse est vide.");
        assertEquals(Optional.empty(), planning.premierLibre(Integer.MAX_VALUE), "Une durée plus longue que la journée ne tient jamais.");
        assertEquals(List.of(de(30, 1400)), planning.creneaux(), "Chercher un créneau libre ne réserve rien.");
    }

    @Test
    void dureeInvalide() {
        var e = assertThrows(IllegalArgumentException.class, () -> new Planning().premierLibre(0), "Une durée nulle est refusée.");
        assertEquals("durée invalide : 0", e.getMessage(), "Le message de la durée refusée n'est pas celui de l'énoncé.");
        assertThrows(IllegalArgumentException.class, () -> new Planning().premierLibre(-5), "Une durée négative est refusée.");
    }

    @Test
    void listeRenvoyee() {
        Planning planning = new Planning();
        planning.reserver(de(480, 540));
        List<Creneau> vue = planning.creneaux();
        assertThrows(UnsupportedOperationException.class, () -> vue.add(de(500, 520)), "La liste renvoyée doit refuser les modifications.");
        planning.reserver(de(600, 660));
        assertEquals(1, vue.size(), "Une liste obtenue plus tôt ne doit pas changer après une réservation.");
    }

    /** Une longue suite d'appels au hasard, comparée à un modèle naïf : une liste sans ordre. */
    @Test
    void suiteAuHasard() {
        Random hasard = new Random(1720);
        for (int essai = 0; essai < 60; essai++) {
            Planning planning = new Planning();
            List<Creneau> modele = new ArrayList<>();
            for (int k = 0; k < 40; k++) {
                int debut = hasard.nextInt(1400);
                int duree = 1 + hasard.nextInt(200);
                if (hasard.nextInt(3) > 0 || modele.isEmpty()) {
                    Creneau c = de(debut, Math.min(1440, debut + duree));
                    if (modele.stream().noneMatch(m -> m.debut() < c.fin() && c.debut() < m.fin())) {
                        planning.reserver(c);
                        modele.add(c);
                    }
                } else if (hasard.nextBoolean()) {
                    Creneau c = modele.remove(hasard.nextInt(modele.size()));
                    assertTrue(planning.annuler(c), "Annuler un créneau réservé doit réussir.");
                } else {
                    Creneau c = modele.get(hasard.nextInt(modele.size()));
                    Creneau nouveau = de(c.debut(), Math.min(1440, c.debut() + duree));
                    if (modele.stream().noneMatch(m -> !m.equals(c) && m.debut() < nouveau.fin() && nouveau.debut() < m.fin())) {
                        planning.changerFin(c, nouveau.fin());
                        modele.set(modele.indexOf(c), nouveau);
                    } else {
                        assertThrows(IllegalStateException.class, () -> planning.changerFin(c, nouveau.fin()), "Une fin qui crée un chevauchement est refusée, quel que soit le planning.");
                    }
                }
                modele.sort(Comparator.comparingInt(Creneau::debut));
                assertEquals(modele, planning.creneaux(), "Après une suite d'appels, le planning ne contient pas les bons créneaux dans l'ordre.");
            }
            assertTrue(Planning.invariantRespecte(planning.creneaux()), "Après une suite d'appels, l'invariant devrait être respecté.");
        }
    }
}
