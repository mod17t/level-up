package silice;

import java.util.Locale;

/** Une puce mesurée par le banc : fréquence en MHz, consommation en mW. */
public record Puce(String id, int frequence, int consommation) {
    public static final int CONSOMMATION_MAX = 5000;

    public Puce {
        // À FAIRE : refuser les mesures impossibles, puis normaliser l'identifiant
    }

    public Categorie categorie() {
        // À FAIRE
        return Categorie.pour(frequence);
    }

    /** Efficacité en MHz par watt. */
    public double efficacite() {
        // À FAIRE
        return 0;
    }
}
