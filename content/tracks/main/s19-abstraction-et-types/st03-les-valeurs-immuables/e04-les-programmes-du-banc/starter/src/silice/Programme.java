package silice;

import java.util.ArrayList;
import java.util.List;

/** Programme de test d'un banc. Version fautive : un ajustement change le programme pour tout le monde. */
public final class Programme {
    private final String nom;
    private final List<Integer> paliers;
    private final List<String> motifs = new ArrayList<>();

    private Programme(String nom, List<Integer> paliers) {
        this.nom = nom;
        this.paliers = paliers;
    }

    public static Programme initial(String nom, List<Integer> paliers) {
        return new Programme(nom, paliers);
    }

    public String nom() {
        return nom;
    }

    public List<Integer> paliers() {
        return paliers;
    }

    public Programme decaler(int ecart, String motif) {
        paliers.replaceAll(palier -> palier + ecart);
        motifs.add(motif);
        return this;
    }

    public Programme ajouter(int palier, String motif) {
        paliers.add(palier);
        motifs.add(motif);
        return this;
    }

    public Programme retirer(int palier, String motif) {
        paliers.remove(palier);
        motifs.add(motif);
        return this;
    }

    public List<String> historique() {
        return motifs;
    }

    public Programme version(int n) {
        return this;
    }
}
