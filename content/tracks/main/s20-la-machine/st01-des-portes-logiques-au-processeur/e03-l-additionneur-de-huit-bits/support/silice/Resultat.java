package silice;

/** Ce qui sort d'une chaîne d'additionneurs : les bits (case 0 = poids faible) et la retenue finale. */
public record Resultat(boolean[] bits, boolean retenue) {}
