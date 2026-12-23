package silice;

import java.util.ArrayList;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Function;
import java.util.function.Predicate;

/** Les boucles de l'équipe, écrites une fois pour toutes. */
public final class Listes {
    private Listes() {
    }

    public static <T, R> List<R> transformer(List<T> elements, Function<? super T, ? extends R> f) {
        List<R> resultats = new ArrayList<>(elements.size());
        for (T x : elements) {
            resultats.add(f.apply(x));
        }
        return resultats;
    }

    public static <T> List<T> filtrer(List<T> elements, Predicate<? super T> garde) {
        List<T> gardes = new ArrayList<>();
        for (T x : elements) {
            if (garde.test(x)) {
                gardes.add(x);
            }
        }
        return gardes;
    }

    /** A est le type de ce qui s'accumule : il peut être différent de T, le type des éléments. */
    public static <T, A> A reduire(List<T> elements, A depart, BiFunction<A, ? super T, A> etape) {
        A absorbe = depart;
        for (T x : elements) {
            absorbe = etape.apply(absorbe, x);
        }
        return absorbe;
    }

    public static <T> boolean tous(List<T> elements, Predicate<? super T> garde) {
        for (T x : elements) {
            if (!garde.test(x)) {
                return false;
            }
        }
        return true;
    }

    public static double produit(List<Double> facteurs) {
        return reduire(facteurs, 1.0, (absorbe, facteur) -> absorbe * facteur);
    }
}
