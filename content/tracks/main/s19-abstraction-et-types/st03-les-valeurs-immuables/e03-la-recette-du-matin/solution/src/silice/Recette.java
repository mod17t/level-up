package silice;

import java.util.HashMap;
import java.util.Map;

/** Une recette de tri : un nom, et la fréquence minimale (en MHz) exigée pour certaines catégories. */
public record Recette(String nom, Map<Categorie, Integer> frequencesMin) {
    public Recette {
        if (nom == null || nom.isBlank()) {
            throw new IllegalArgumentException("nom vide");
        }
        frequencesMin = Map.copyOf(frequencesMin);
        for (int mhz : frequencesMin.values()) {
            if (mhz <= 0) {
                throw new IllegalArgumentException("fréquence invalide : " + mhz);
            }
        }
    }

    /** La fréquence fixée par la recette, ou celle de l'enum si elle n'en fixe pas. */
    public int frequenceMin(Categorie categorie) {
        return frequencesMin.getOrDefault(categorie, categorie.frequenceMin());
    }

    public Recette avecNom(String nom) {
        return new Recette(nom, frequencesMin);
    }

    public Recette avecFrequence(Categorie categorie, int mhz) {
        Map<Categorie, Integer> suite = new HashMap<>(frequencesMin);
        suite.put(categorie, mhz);
        return new Recette(nom, suite);
    }

    public Recette sansFrequence(Categorie categorie) {
        Map<Categorie, Integer> suite = new HashMap<>(frequencesMin);
        suite.remove(categorie);
        return new Recette(nom, suite);
    }
}
