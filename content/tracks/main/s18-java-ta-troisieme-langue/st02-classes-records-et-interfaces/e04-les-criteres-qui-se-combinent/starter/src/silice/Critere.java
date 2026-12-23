package silice;

import java.util.ArrayList;
import java.util.List;

/** Une règle qui accepte ou refuse une puce. */
public interface Critere {
    boolean accepte(Puce puce);

    static Critere frequenceMin(int mhz) {
        return puce -> puce.frequence() >= mhz;
    }

    static Critere consommationMax(int mw) {
        // À FAIRE
        return puce -> false;
    }

    static Critere categorie(Categorie categorie) {
        // À FAIRE
        return puce -> false;
    }

    default Critere et(Critere autre) {
        // À FAIRE
        return this;
    }

    default Critere ou(Critere autre) {
        // À FAIRE
        return this;
    }

    default Critere non() {
        // À FAIRE
        return this;
    }

    default List<Puce> toutes(List<Puce> puces) {
        List<Puce> acceptees = new ArrayList<>();
        // À FAIRE
        return acceptees;
    }
}
