package silice;

/** L'addition et la soustraction du P8, colonne par colonne. Case 0 = bit de poids faible. */
public final class Additionneur {
    private Additionneur() {}

    /** Additionne trois bits : le bit posé et la retenue suivante. */
    public static Colonne additionneurComplet(boolean a, boolean b, boolean retenue) {
        // À FAIRE
        return new Colonne(false, false);
    }

    /** a + b, plus 1 si retenueEntrante vaut true. */
    public static Resultat additionner(boolean[] a, boolean[] b, boolean retenueEntrante) {
        // À FAIRE
        return new Resultat(new boolean[a.length], false);
    }

    /** a - b, calculé avec additionner. */
    public static Resultat soustraire(boolean[] a, boolean[] b) {
        // À FAIRE
        return new Resultat(new boolean[a.length], false);
    }

    public static boolean estNul(boolean[] bits) {
        // À FAIRE
        return false;
    }
}
