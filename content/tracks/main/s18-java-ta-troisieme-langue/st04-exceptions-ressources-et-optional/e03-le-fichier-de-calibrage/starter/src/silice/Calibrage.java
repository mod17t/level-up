package silice;

import java.util.List;
import java.util.Optional;

/** Les réglages du banc, lus dans un fichier de calibrage. */
public final class Calibrage {
    public static Calibrage lire(List<String> lignes) throws CalibrageInvalideException {
        return new Calibrage();
    }

    public Optional<Integer> valeur(String cle) {
        return Optional.empty();
    }

    public int valeurOu(String cle, int defaut) {
        return 0;
    }
}
