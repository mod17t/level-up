package gym;

/** Les grappes de serveurs reliés. */
public final class Grappes {
    private final int[] parent;
    private final int[] taille;
    private int nombre;

    public Grappes(int n) {
        parent = new int[n];
        taille = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            taille[i] = 1;
        }
        nombre = n;
    }

    /** Le représentant de la grappe de a, en raccourcissant le chemin parcouru (sans récursion). */
    private int racine(int a) {
        int r = a;
        while (parent[r] != r) {
            r = parent[r];
        }
        while (parent[a] != r) {
            int suivant = parent[a];
            parent[a] = r;
            a = suivant;
        }
        return r;
    }

    public void relier(int a, int b) {
        int ra = racine(a);
        int rb = racine(b);
        if (ra == rb) {
            return;
        }
        if (taille[ra] < taille[rb]) {      // la petite grappe sous la grande : arbres peu profonds
            int t = ra;
            ra = rb;
            rb = t;
        }
        parent[rb] = ra;
        taille[ra] += taille[rb];
        nombre--;
    }

    public boolean ensemble(int a, int b) {
        return racine(a) == racine(b);
    }

    public int nombre() {
        return nombre;
    }

    public int taille(int a) {
        return taille[racine(a)];
    }
}
