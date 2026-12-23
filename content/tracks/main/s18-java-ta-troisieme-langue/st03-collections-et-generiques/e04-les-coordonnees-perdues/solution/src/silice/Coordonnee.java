package silice;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Une position sur une plaquette. */
public final class Coordonnee {
    private final int x;
    private final int y;

    public Coordonnee(int x, int y) {
        if (x < 0 || y < 0) {
            throw new IllegalArgumentException("coordonnée invalide : (" + x + ", " + y + ")");
        }
        this.x = x;
        this.y = y;
    }

    public int x() {
        return x;
    }

    public int y() {
        return y;
    }

    @Override
    public boolean equals(Object autre) {
        return autre instanceof Coordonnee c && x == c.x && y == c.y;
    }

    @Override
    public int hashCode() {
        return Objects.hash(x, y);
    }

    @Override
    public String toString() {
        return "(" + x + ", " + y + ")";
    }

    public List<Coordonnee> voisines(int largeur, int hauteur) {
        List<Coordonnee> voisines = new ArrayList<>();
        int[][] decalages = {{0, -1}, {1, 0}, {0, 1}, {-1, 0}};
        for (int[] d : decalages) {
            int nx = x + d[0];
            int ny = y + d[1];
            if (nx >= 0 && nx < largeur && ny >= 0 && ny < hauteur) {
                voisines.add(new Coordonnee(nx, ny));
            }
        }
        return voisines;
    }
}
