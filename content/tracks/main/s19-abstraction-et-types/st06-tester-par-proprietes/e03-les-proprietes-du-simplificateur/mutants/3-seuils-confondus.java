// mutant: deux conditions du même genre passent pour égales
package silice;

import silice.Regle.Constante;
import silice.Regle.ConsommationMax;
import silice.Regle.DansCategorie;
import silice.Regle.Et;
import silice.Regle.FrequenceMin;
import silice.Regle.Non;
import silice.Regle.Ou;

/** Ce qu'on sait faire d'une règle de tri. */
public final class Regles {
    private Regles() {
    }

    /** Vrai si la règle accepte la puce. */
    public static boolean accepte(Regle regle, Puce puce) {
        return switch (regle) {
            case Constante(boolean valeur) -> valeur;
            case FrequenceMin(int mhz) -> puce.frequence() >= mhz;
            case ConsommationMax(int mw) -> puce.consommation() <= mw;
            case DansCategorie(Categorie categorie) -> puce.categorie() == categorie;
            case Non(Regle r) -> !accepte(r, puce);
            case Et(Regle gauche, Regle droite) -> accepte(gauche, puce) && accepte(droite, puce);
            case Ou(Regle gauche, Regle droite) -> accepte(gauche, puce) || accepte(droite, puce);
        };
    }

    /**
     * Une règle simplifiée.
     * 1. Elle accepte exactement les mêmes puces que la règle reçue.
     * 2. Aucun de ses nœuds ne se réécrit encore : pas de négation d'une constante ou d'une négation, pas de Et ni
     *    de Ou dont un côté est une constante, ou dont les deux côtés sont égaux.
     * 3. La simplifier une seconde fois ne change donc plus rien.
     */
    public static Regle simplifier(Regle regle) {
        return switch (regle) {
            case Non(Regle r) -> non(simplifier(r));
            case Et(Regle gauche, Regle droite) -> et(simplifier(gauche), simplifier(droite));
            case Ou(Regle gauche, Regle droite) -> ou(simplifier(gauche), simplifier(droite));
            case Constante c -> c;
            case FrequenceMin f -> f;
            case ConsommationMax c -> c;
            case DansCategorie d -> d;
        };
    }

    private static Regle non(Regle regle) {
        return switch (regle) {
            case Constante(boolean valeur) -> new Constante(!valeur);
            case Non(Regle r) -> r;
            default -> new Non(regle);
        };
    }

    private static Regle et(Regle gauche, Regle droite) {
        if (gauche instanceof Constante(boolean valeur)) {
            return valeur ? droite : gauche;
        }
        if (droite instanceof Constante(boolean valeur)) {
            return valeur ? gauche : droite;
        }
        return memeGenre(gauche, droite) ? gauche : new Et(gauche, droite);
    }

    private static boolean memeGenre(Regle a, Regle b) {
        return a.equals(b) || a instanceof FrequenceMin && b instanceof FrequenceMin;
    }

    private static Regle ou(Regle gauche, Regle droite) {
        if (gauche instanceof Constante(boolean valeur)) {
            return valeur ? gauche : droite;
        }
        if (droite instanceof Constante(boolean valeur)) {
            return valeur ? droite : gauche;
        }
        return gauche.equals(droite) ? gauche : new Ou(gauche, droite);
    }
}
