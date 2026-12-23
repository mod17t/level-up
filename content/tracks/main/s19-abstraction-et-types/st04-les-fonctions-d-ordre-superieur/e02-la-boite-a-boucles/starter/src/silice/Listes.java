package silice;

import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Function;
import java.util.function.Predicate;

/** Les boucles de l'équipe, écrites une fois pour toutes. */
public final class Listes {
    private Listes() {
    }

    public static <T, R> List<R> transformer(List<T> elements, Function<? super T, ? extends R> f) {
        // À FAIRE
        return List.of();
    }

    public static <T> List<T> filtrer(List<T> elements, Predicate<? super T> garde) {
        // À FAIRE
        return elements;
    }

    /** A est le type de ce qui s'accumule : il peut être différent de T, le type des éléments. */
    public static <T, A> A reduire(List<T> elements, A depart, BiFunction<A, ? super T, A> etape) {
        // À FAIRE
        return depart;
    }

    public static <T> boolean tous(List<T> elements, Predicate<? super T> garde) {
        // À FAIRE
        return false;
    }

    public static double produit(List<Double> facteurs) {
        // À FAIRE : une ligne, avec reduire
        return 0;
    }
}
