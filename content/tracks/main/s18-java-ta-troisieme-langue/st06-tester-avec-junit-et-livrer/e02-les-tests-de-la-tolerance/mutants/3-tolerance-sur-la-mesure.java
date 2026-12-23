// mutant: la tolérance est calculée sur la mesure au lieu de la cible
package silice;

import java.util.List;

/** Contrôle des mesures du banc par rapport à une valeur cible. */
public final class Tolerance {
    private Tolerance() {
    }

    /**
     * Vrai si l'écart entre la mesure et la cible ne dépasse pas « pourcent » % de la cible.
     * Les bornes sont comprises : 1050 est dans une tolérance de 5 % autour de 1000, 950 aussi.
     * Une cible nulle ou négative, ou un pourcentage négatif, lèvent IllegalArgumentException.
     */
    public static boolean dansTolerance(double mesure, double cible, double pourcent) {
        if (cible <= 0 || pourcent < 0) {
            throw new IllegalArgumentException("paramètres invalides");
        }
        return Math.abs(mesure - cible) <= mesure * pourcent / 100;
    }

    /**
     * Verdict d'une série de mesures : « conforme » si toutes sont dans la tolérance, « à recalibrer » si une
     * ou deux en sortent, « hors service » à partir de trois. Une série vide lève IllegalArgumentException.
     */
    public static String verdict(List<Double> mesures, double cible, double pourcent) {
        if (mesures.isEmpty()) {
            throw new IllegalArgumentException("aucune mesure");
        }
        int hors = 0;
        for (double mesure : mesures) {
            if (!dansTolerance(mesure, cible, pourcent)) {
                hors++;
            }
        }
        if (hors == 0) {
            return "conforme";
        }
        return hors >= 3 ? "hors service" : "à recalibrer";
    }
}
