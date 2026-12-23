package silice;

/** Un créneau du banc : de la minute « debut » comprise à la minute « fin » exclue, comptées depuis minuit. */
public record Creneau(int debut, int fin) {
    public static final int FIN_DE_JOURNEE = 1440;

    public Creneau {
        if (debut < 0 || fin > FIN_DE_JOURNEE || debut >= fin) {
            throw new IllegalArgumentException("créneau invalide : " + debut + "-" + fin);
        }
    }
}
