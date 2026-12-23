package silice;

/** L'addition et la soustraction du P8, colonne par colonne. Case 0 = bit de poids faible. */
public final class Additionneur {
    private Additionneur() {}

    public static Colonne additionneurComplet(boolean a, boolean b, boolean retenue) {
        boolean unSeul = a ^ b;
        boolean somme = unSeul ^ retenue;
        boolean suivante = (a && b) || (unSeul && retenue);
        return new Colonne(somme, suivante);
    }

    public static Resultat additionner(boolean[] a, boolean[] b, boolean retenueEntrante) {
        if (a.length != b.length) {
            throw new IllegalArgumentException("longueurs différentes : " + a.length + " et " + b.length);
        }
        boolean[] bits = new boolean[a.length];
        boolean retenue = retenueEntrante;
        for (int i = 0; i < a.length; i++) {
            Colonne colonne = additionneurComplet(a[i], b[i], retenue);
            bits[i] = colonne.somme();
            retenue = colonne.retenue();
        }
        return new Resultat(bits, retenue);
    }

    public static Resultat soustraire(boolean[] a, boolean[] b) {
        boolean[] inverse = new boolean[b.length];
        for (int i = 0; i < b.length; i++) {
            inverse[i] = !b[i];
        }
        return additionner(a, inverse, true);
    }

    public static boolean estNul(boolean[] bits) {
        boolean unBitVautUn = false;
        for (boolean bit : bits) {
            unBitVautUn = unBitVautUn || bit;
        }
        return !unBitVautUn;
    }
}
