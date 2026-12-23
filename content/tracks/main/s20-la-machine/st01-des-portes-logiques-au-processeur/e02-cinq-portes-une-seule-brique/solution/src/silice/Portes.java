package silice;

/** Les portes du modèle, construites avec la seule porte NON-ET. */
public final class Portes {
    private Portes() {}

    public static boolean non(boolean a) {
        return NonEt.de(a, a);
    }

    public static boolean et(boolean a, boolean b) {
        return non(NonEt.de(a, b));
    }

    public static boolean ou(boolean a, boolean b) {
        return NonEt.de(non(a), non(b));
    }

    public static boolean ouExclusif(boolean a, boolean b) {
        boolean seulementA = et(a, non(b));
        boolean seulementB = et(non(a), b);
        return ou(seulementA, seulementB);
    }

    public static boolean selecteur(boolean choix, boolean a, boolean b) {
        boolean aSiChoisi = et(non(choix), a);
        boolean bSiChoisi = et(choix, b);
        return ou(aSiChoisi, bSiChoisi);
    }
}
