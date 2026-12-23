package silice;

import java.util.Locale;

/** Une puce mesurée par le banc : fréquence en MHz, consommation en mW. */
public record Puce(String id, int frequence, int consommation) {
    public static final int CONSOMMATION_MAX = 5000;

    public Puce {
        if (id == null || id.isBlank()) {
            throw new IllegalArgumentException("identifiant vide");
        }
        if (frequence <= 0) {
            throw new IllegalArgumentException("fréquence invalide : " + frequence);
        }
        if (consommation <= 0) {
            throw new IllegalArgumentException("consommation invalide : " + consommation);
        }
        id = id.trim().toUpperCase(Locale.ROOT);
    }

    public Categorie categorie() {
        return consommation > CONSOMMATION_MAX ? Categorie.REBUT : Categorie.pour(frequence);
    }

    /** Efficacité en MHz par watt. */
    public double efficacite() {
        return frequence * 1000.0 / consommation;
    }
}
