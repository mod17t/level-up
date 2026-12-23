package silice;

/** Ce qu'on sait faire d'une règle de tri. */
public final class Regles {
    private Regles() {
    }

    /** Vrai si la règle accepte la puce. */
    public static boolean accepte(Regle regle, Puce puce) {
        return switch (regle) {
            case Regle.Constante(boolean valeur) -> valeur;
            case Regle.FrequenceMin(int mhz) -> puce.frequence() >= mhz;
            case Regle.ConsommationMax c -> false; // À FAIRE
            case Regle.DansCategorie c -> false; // À FAIRE
            case Regle.Non n -> false; // À FAIRE
            case Regle.Et e -> false; // À FAIRE
            case Regle.Ou o -> false; // À FAIRE
        };
    }

    /** La règle écrite en français, lisible par un commercial. */
    public static String texte(Regle regle) {
        // À FAIRE : un switch à motifs, avec une branche par cas et sans default
        return "";
    }
}
