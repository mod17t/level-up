package silice;

/** Le journal d'une plaquette a trop de lignes illisibles pour qu'on en tire une conclusion. */
public final class JournalIllisibleException extends Exception {
    private final int invalides;
    private final int lignes;

    public JournalIllisibleException(int invalides, int lignes) {
        super("journal illisible (invalides : " + invalides + ", lignes : " + lignes + ")");
        this.invalides = invalides;
        this.lignes = lignes;
    }

    public int invalides() {
        return invalides;
    }

    public int lignes() {
        return lignes;
    }
}
