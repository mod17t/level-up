package silice;

/** Ce qu'on sait faire d'une règle de tri. */
public final class Regles {
    private Regles() {
    }

    /** Vrai si la règle accepte la puce. */
    public static boolean accepte(Regle regle, Puce puce) {
        return switch (regle) {
            case Regle.Constante(boolean valeur) -> valeur;
            case Regle.FrequenceMin(int mhz) -> puce.frequence() >= mhz;
            case Regle.ConsommationMax(int mw) -> puce.consommation() <= mw;
            case Regle.DansCategorie(Categorie categorie) -> puce.categorie() == categorie;
            case Regle.Non(Regle r) -> !accepte(r, puce);
            case Regle.Et(Regle gauche, Regle droite) -> accepte(gauche, puce) && accepte(droite, puce);
            case Regle.Ou(Regle gauche, Regle droite) -> accepte(gauche, puce) || accepte(droite, puce);
        };
    }

    /** La règle écrite en français, lisible par un commercial. */
    public static String texte(Regle regle) {
        return switch (regle) {
            case Regle.Constante(boolean valeur) -> valeur ? "toujours" : "jamais";
            case Regle.FrequenceMin(int mhz) -> "fréquence ≥ " + mhz;
            case Regle.ConsommationMax(int mw) -> "consommation ≤ " + mw;
            case Regle.DansCategorie(Categorie categorie) -> "catégorie " + categorie;
            case Regle.Non(Regle r) -> "non (" + texte(r) + ")";
            case Regle.Et(Regle gauche, Regle droite) -> "(" + texte(gauche) + " et " + texte(droite) + ")";
            case Regle.Ou(Regle gauche, Regle droite) -> "(" + texte(gauche) + " ou " + texte(droite) + ")";
        };
    }
}
