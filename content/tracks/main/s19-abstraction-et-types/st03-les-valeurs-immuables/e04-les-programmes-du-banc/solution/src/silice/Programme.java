package silice;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;

/** Programme de test d'un banc : une valeur, qui connaît la version dont elle est issue. */
public final class Programme {
    private final String nom;
    private final List<Integer> paliers;
    /** La version d'avant le dernier ajustement et le motif de celui-ci ; tous deux null pour un programme initial. */
    private final Programme precedent;
    private final String motif;

    private Programme(String nom, List<Integer> paliers, Programme precedent, String motif) {
        if (nom == null || nom.isBlank()) {
            throw new IllegalArgumentException("nom vide");
        }
        List<Integer> copie = List.copyOf(paliers);
        if (copie.isEmpty()) {
            throw new IllegalArgumentException("aucun palier");
        }
        for (int palier : copie) {
            if (palier <= 0) {
                throw new IllegalArgumentException("palier invalide : " + palier);
            }
        }
        for (int i = 1; i < copie.size(); i++) {
            if (copie.get(i - 1) >= copie.get(i)) {
                throw new IllegalArgumentException("paliers non croissants");
            }
        }
        this.nom = nom;
        this.paliers = copie;
        this.precedent = precedent;
        this.motif = motif;
    }

    public static Programme initial(String nom, List<Integer> paliers) {
        return new Programme(nom, paliers, null, null);
    }

    public String nom() {
        return nom;
    }

    public List<Integer> paliers() {
        return paliers;
    }

    public Programme decaler(int ecart, String motif) {
        verifierMotif(motif);
        return new Programme(nom, paliers.stream().map(palier -> palier + ecart).toList(), this, motif);
    }

    public Programme ajouter(int palier, String motif) {
        verifierMotif(motif);
        if (paliers.contains(palier)) {
            throw new IllegalArgumentException("palier déjà présent : " + palier);
        }
        List<Integer> suite = new ArrayList<>(paliers);
        suite.add(palier);
        Collections.sort(suite);
        return new Programme(nom, suite, this, motif);
    }

    public Programme retirer(int palier, String motif) {
        verifierMotif(motif);
        List<Integer> suite = new ArrayList<>(paliers);
        if (!suite.remove(Integer.valueOf(palier))) {
            throw new IllegalArgumentException("palier absent : " + palier);
        }
        return new Programme(nom, suite, this, motif);
    }

    private static void verifierMotif(String motif) {
        if (motif == null || motif.isBlank()) {
            throw new IllegalArgumentException("motif vide");
        }
    }

    public List<String> historique() {
        List<String> motifs = new ArrayList<>();
        for (Programme p = this; p.precedent != null; p = p.precedent) {
            motifs.add(p.motif);
        }
        Collections.reverse(motifs);
        return List.copyOf(motifs);
    }

    public Programme version(int n) {
        int derniere = historique().size();
        if (n < 0 || n > derniere) {
            throw new IllegalArgumentException("version inconnue : " + n);
        }
        Programme p = this;
        for (int i = derniere; i > n; i--) {
            p = p.precedent;
        }
        return p;
    }

    @Override
    public boolean equals(Object autre) {
        return autre instanceof Programme p && nom.equals(p.nom) && paliers.equals(p.paliers);
    }

    @Override
    public int hashCode() {
        return Objects.hash(nom, paliers);
    }

    @Override
    public String toString() {
        return nom + " " + paliers;
    }
}
