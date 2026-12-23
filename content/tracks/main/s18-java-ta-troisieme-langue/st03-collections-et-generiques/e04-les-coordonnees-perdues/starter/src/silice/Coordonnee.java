package silice;

import java.util.ArrayList;
import java.util.List;

/** Une position sur une plaquette. */
public final class Coordonnee {
    private final int x;
    private final int y;

    public Coordonnee(int x, int y) {
        // À FAIRE : refuser une coordonnée négative
        this.x = x;
        this.y = y;
    }

    public int x() {
        return x;
    }

    public int y() {
        return y;
    }

    public boolean equals(Coordonnee autre) {
        return autre != null && x == autre.x && y == autre.y;
    }

    // À FAIRE : la carte des défauts ne retrouve pas les coordonnées

    public List<Coordonnee> voisines(int largeur, int hauteur) {
        List<Coordonnee> voisines = new ArrayList<>();
        // À FAIRE
        return voisines;
    }
}
