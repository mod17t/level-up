package silice;

import java.math.BigInteger;

/** Passe d'un nombre à ses bits (case 0 = poids faible) et retour, pour les tests. */
final class Nombres {
    private Nombres() {}

    static boolean[] bits(BigInteger n, int longueur) {
        boolean[] bits = new boolean[longueur];
        for (int i = 0; i < longueur; i++) {
            bits[i] = n.testBit(i);
        }
        return bits;
    }

    static boolean[] octet(int n) {
        return bits(BigInteger.valueOf(n), 8);
    }

    static BigInteger valeur(boolean[] bits) {
        BigInteger n = BigInteger.ZERO;
        for (int i = 0; i < bits.length; i++) {
            if (bits[i]) {
                n = n.setBit(i);
            }
        }
        return n;
    }
}
