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
        for (int i = 1; i < creneaux.size(); i++) {
            if (creneaux.get(i - 1).fin() > creneaux.get(i).debut()) {
                return false;
            }
        }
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
        return creneaux.remove(c);
    }

    public void changerFin(Creneau c, int nouvelleFin) {
        int i = creneaux.indexOf(c);
        if (i == -1) {
            throw new IllegalArgumentException("créneau inconnu : " + c.debut() + "-" + c.fin());
        }
        Creneau nouveau = new Creneau(c.debut(), nouvelleFin);
        if (i + 1 < creneaux.size() && creneaux.get(i + 1).debut() < nouvelleFin) {
            throw occupe(creneaux.get(i + 1));
        }
        creneaux.set(i, nouveau);
    }

    public Optional<Creneau> premierLibre(int duree) {
        if (duree <= 0) {
            throw new IllegalArgumentException("durée invalide : " + duree);
        }
        int libreDepuis = 0;
        for (Creneau c : creneaux) {
            if (c.debut() - libreDepuis >= duree) {
                return Optional.of(new Creneau(libreDepuis, libreDepuis + duree));
            }
            libreDepuis = c.fin();
        }
        if (Creneau.FIN_DE_JOURNEE - libreDepuis >= duree) {
            return Optional.of(new Creneau(libreDepuis, libreDepuis + duree));
        }
        return Optional.empty();
    }

    public List<Creneau> creneaux() {
        return List.copyOf(creneaux);
    }

    private static IllegalStateException occupe(Creneau c) {
        return new IllegalStateException("créneau occupé : " + c.debut() + "-" + c.fin());
    }
}
