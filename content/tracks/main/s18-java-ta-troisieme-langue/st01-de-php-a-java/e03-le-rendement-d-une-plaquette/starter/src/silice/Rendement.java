package silice;

public final class Rendement {
    private Rendement() {
    }

    /** Pourcentage de bonnes puces, arrondi au dixième. */
    public static double pourcentage(int bonnes, int total) {
        // À FAIRE : refuser un total ou un nombre de bonnes impossible
        return bonnes / total * 100;
    }

    /** Nombre total de puces d'un lot de plaquettes. */
    public static long pucesProduites(int plaquettes, int pucesParPlaquette) {
        return plaquettes * pucesParPlaquette;
    }

    /** « excellent », « correct » ou « à analyser ». */
    public static String verdict(double pourcentage) {
        // À FAIRE
        return "";
    }
}
