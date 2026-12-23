package silice;

/** Un fichier de calibrage mal écrit : le message commence par le numéro de ligne. */
public final class CalibrageInvalideException extends Exception {
    private final int ligne;

    public CalibrageInvalideException(int ligne, String message) {
        super("ligne " + ligne + " : " + message);
        this.ligne = ligne;
    }

    public int ligne() {
        return ligne;
    }
}
