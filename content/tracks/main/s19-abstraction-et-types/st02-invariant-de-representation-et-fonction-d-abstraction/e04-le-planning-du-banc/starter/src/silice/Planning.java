package silice;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Les créneaux réservés sur le banc pour une journée.
 *
 * Représente : l'ensemble des créneaux de la liste.
 * Invariant : les créneaux sont rangés dans l'ordre de la journée, et deux créneaux ne se chevauchent jamais.
 */
public final class Planning {
    private final List<Creneau> creneaux = new ArrayList<>();

    /** Vrai si cette liste est un état interne permis. Visible dans le paquetage, pour les tests. */
    static boolean invariantRespecte(List<Creneau> creneaux) {
        // À FAIRE
        return true;
    }

    /** Démontrée dans « La preuve de la réservation » : rien à changer ici. */
    public void reserver(Creneau c) {
        int i = 0;
        while (i < creneaux.size() && creneaux.get(i).fin() <= c.debut()) {
            i++;
        }
        if (i < creneaux.size() && creneaux.get(i).debut() < c.fin()) {
            throw occupe(creneaux.get(i));
        }
        creneaux.add(i, c);
    }

    public boolean annuler(Creneau c) {
        // À FAIRE
        return false;
    }

    public void changerFin(Creneau c, int nouvelleFin) {
        // À FAIRE
    }

    public Optional<Creneau> premierLibre(int duree) {
        // À FAIRE
        return Optional.empty();
    }

    public List<Creneau> creneaux() {
        // À FAIRE
        return creneaux;
    }

    private static IllegalStateException occupe(Creneau c) {
        return new IllegalStateException("créneau occupé : " + c.debut() + "-" + c.fin());
    }
}
