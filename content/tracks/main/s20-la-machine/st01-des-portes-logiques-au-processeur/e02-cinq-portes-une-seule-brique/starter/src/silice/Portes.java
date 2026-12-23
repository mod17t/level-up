package silice;

/** Les portes du modèle, construites avec la seule porte NON-ET. */
public final class Portes {
    private Portes() {}

    public static boolean non(boolean a) {
        return NonEt.de(a, a);
    }

    public static boolean et(boolean a, boolean b) {
        // À FAIRE
        return false;
    }

    public static boolean ou(boolean a, boolean b) {
        // À FAIRE
        return false;
    }

    public static boolean ouExclusif(boolean a, boolean b) {
        // À FAIRE
        return false;
    }

    /** a si choix vaut false, b si choix vaut true. */
    public static boolean selecteur(boolean choix, boolean a, boolean b) {
        // À FAIRE
        return false;
    }
}
