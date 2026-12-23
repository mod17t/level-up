package silice;

/** Une règle de tri : une donnée, que l'on peut évaluer, afficher ou simplifier. */
public sealed interface Regle {
    record Constante(boolean valeur) implements Regle {}
    record FrequenceMin(int mhz) implements Regle {}
    record ConsommationMax(int mw) implements Regle {}
    record DansCategorie(Categorie categorie) implements Regle {}
    record Non(Regle regle) implements Regle {}
    record Et(Regle gauche, Regle droite) implements Regle {}
    record Ou(Regle gauche, Regle droite) implements Regle {}
}
