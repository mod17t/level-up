package silice;

/** Catégories de vente, de la plus rapide à la plus lente. */
public enum Categorie {
    PREMIUM(3200),
    STANDARD(2600),
    ECO(1800),
    REBUT(0);

    private final int frequenceMin;

    Categorie(int frequenceMin) {
        this.frequenceMin = frequenceMin;
    }

    public int frequenceMin() {
        return frequenceMin;
    }

    /** La première catégorie, dans l'ordre de déclaration, dont la fréquence minimale est atteinte. */
    public static Categorie pour(int frequence) {
        for (Categorie c : values()) {
            if (frequence >= c.frequenceMin) {
                return c;
            }
        }
        return REBUT;
    }
}
