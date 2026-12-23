package silice;

/** Ce qui sort d'une colonne d'addition : le bit posé et la retenue pour la colonne suivante. */
public record Colonne(boolean somme, boolean retenue) {}
