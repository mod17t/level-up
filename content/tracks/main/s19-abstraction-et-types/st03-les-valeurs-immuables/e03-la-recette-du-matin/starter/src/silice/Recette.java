package silice;

import java.util.Map;

/** Une recette de tri : un nom, et la fréquence minimale (en MHz) exigée pour certaines catégories. */
public record Recette(String nom, Map<Categorie, Integer> frequencesMin) {
    public Recette {
        // À FAIRE : protéger la recette de l'extérieur, puis vérifier le nom et les fréquences
    }

    /** La fréquence fixée par la recette, ou celle de l'enum si elle n'en fixe pas. */
    public int frequenceMin(Categorie categorie) {
        // À FAIRE
        return 0;
    }

    public Recette avecNom(String nom) {
        // À FAIRE
        return this;
    }

    public Recette avecFrequence(Categorie categorie, int mhz) {
        frequencesMin.put(categorie, mhz); // À CORRIGER : c'est cette ligne qui a changé toutes les recettes
        return this;
    }

    public Recette sansFrequence(Categorie categorie) {
        // À FAIRE
        return this;
    }
}
