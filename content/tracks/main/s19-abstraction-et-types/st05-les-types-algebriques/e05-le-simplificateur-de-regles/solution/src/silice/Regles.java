package silice;

import silice.Regle.Constante;
import silice.Regle.Et;
import silice.Regle.Non;
import silice.Regle.Ou;

/** Ce qu'on sait faire d'une règle de tri. */
public final class Regles {
    private Regles() {
    }

    /** Une règle qui accepte les mêmes puces, réécrite selon les règles de l'énoncé, des feuilles vers la racine. */
    public static Regle simplifier(Regle regle) {
        return switch (regle) {
            case Constante c -> c;
            case Regle.FrequenceMin f -> f;
            case Regle.ConsommationMax c -> c;
            case Regle.DansCategorie d -> d;
            case Non(Regle r) -> non(simplifier(r));
            case Et(Regle gauche, Regle droite) -> et(simplifier(gauche), simplifier(droite));
            case Ou(Regle gauche, Regle droite) -> ou(simplifier(gauche), simplifier(droite));
        };
    }

    /** La négation d'une règle déjà simplifiée. */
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
        return gauche.equals(droite) ? gauche : new Et(gauche, droite);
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
