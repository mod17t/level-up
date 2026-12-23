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
        return puce -> puce.consommation() <= mw;
    }

    static Critere categorie(Categorie categorie) {
        return puce -> puce.categorie() == categorie;
    }

    default Critere et(Critere autre) {
        return puce -> accepte(puce) && autre.accepte(puce);
    }

    default Critere ou(Critere autre) {
        return puce -> accepte(puce) || autre.accepte(puce);
    }

    default Critere non() {
        return puce -> !accepte(puce);
    }

    default List<Puce> toutes(List<Puce> puces) {
        List<Puce> acceptees = new ArrayList<>();
        for (Puce puce : puces) {
            if (accepte(puce)) {
                acceptees.add(puce);
            }
        }
        return acceptees;
    }
}
