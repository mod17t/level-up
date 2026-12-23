package silice;

public final class Rendement {
    private Rendement() {
    }

    /** Pourcentage de bonnes puces, arrondi au dixième. */
    public static double pourcentage(int bonnes, int total) {
        if (total <= 0) {
            throw new IllegalArgumentException("total invalide : " + total);
        }
        if (bonnes < 0 || bonnes > total) {
            throw new IllegalArgumentException("bonnes hors limites : " + bonnes);
        }
        return Math.round(1000.0 * bonnes / total) / 10.0;
    }

    /** Nombre total de puces d'un lot de plaquettes. */
    public static long pucesProduites(int plaquettes, int pucesParPlaquette) {
        return (long) plaquettes * pucesParPlaquette;
    }

    /** « excellent », « correct » ou « à analyser ». */
    public static String verdict(double pourcentage) {
        if (pourcentage >= 95) {
            return "excellent";
        }
        if (pourcentage >= 80) {
            return "correct";
        }
        return "à analyser";
    }
}
