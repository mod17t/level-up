package silice;

import silice.Regle.ConsommationMax;
import silice.Regle.Constante;
import silice.Regle.DansCategorie;
import silice.Regle.Et;
import silice.Regle.FrequenceMin;
import silice.Regle.Non;
import silice.Regle.Ou;

/** Ce que l'on fait d'une règle de tri : l'évaluer, l'afficher, la simplifier. */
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

    /** La règle en français, par exemple « (fréquence ≥ 3000 et non (catégorie REBUT)) ». */
    public static String texte(Regle regle) {
        return switch (regle) {
            case Constante(boolean valeur) -> valeur ? "toujours" : "jamais";
            case FrequenceMin(int mhz) -> "fréquence ≥ " + mhz;
            case ConsommationMax(int mw) -> "consommation ≤ " + mw;
            case DansCategorie(Categorie categorie) -> "catégorie " + categorie;
            case Non(Regle r) -> "non (" + texte(r) + ")";
            case Et(Regle gauche, Regle droite) -> "(" + texte(gauche) + " et " + texte(droite) + ")";
            case Ou(Regle gauche, Regle droite) -> "(" + texte(gauche) + " ou " + texte(droite) + ")";
        };
    }

    /** Une règle qui accepte les mêmes puces : les sous-règles sont simplifiées d'abord, puis le nœud, une fois. */
    public static Regle simplifier(Regle regle) {
        return switch (regle) {
            case Constante c -> c;
            case FrequenceMin f -> f;
            case ConsommationMax c -> c;
            case DansCategorie d -> d;
            case Non(Regle r) -> non(simplifier(r));
            case Et(Regle gauche, Regle droite) -> et(simplifier(gauche), simplifier(droite));
            case Ou(Regle gauche, Regle droite) -> ou(simplifier(gauche), simplifier(droite));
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
        Regle jamais = new Constante(false);
        Regle toujours = new Constante(true);
        if (gauche.equals(jamais) || droite.equals(jamais)) {
            return jamais;
        }
        if (gauche.equals(toujours)) {
            return droite;
        }
        if (droite.equals(toujours)) {
            return gauche;
        }
        return gauche.equals(droite) ? gauche : new Et(gauche, droite);
    }

    private static Regle ou(Regle gauche, Regle droite) {
        Regle jamais = new Constante(false);
        Regle toujours = new Constante(true);
        if (gauche.equals(toujours) || droite.equals(toujours)) {
            return toujours;
        }
        if (gauche.equals(jamais)) {
            return droite;
        }
        if (droite.equals(jamais)) {
            return gauche;
        }
        return gauche.equals(droite) ? gauche : new Ou(gauche, droite);
    }
}
