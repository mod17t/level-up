package silice;

import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Function;
import java.util.function.Predicate;

/** Fabrique et combine des corrections : une mesure entre, une mesure corrigée sort. */
public final class Etalonnage {
    private Etalonnage() {
    }

    public static Function<Double, Double> fixer(BiFunction<Double, Double, Double> formule, double parametre) {
        throw new UnsupportedOperationException("à écrire");
    }

    public static Function<Double, Double> si(Predicate<Double> condition, Function<Double, Double> correction) {
        throw new UnsupportedOperationException("à écrire");
    }

    public static Function<Double, Double> enchainer(List<Function<Double, Double>> corrections) {
        throw new UnsupportedOperationException("à écrire");
    }

    public static Function<Double, Double> repeter(int fois, Function<Double, Double> correction) {
        throw new UnsupportedOperationException("à écrire");
    }

    public static List<Double> etapes(List<Function<Double, Double>> corrections, double mesure) {
        throw new UnsupportedOperationException("à écrire");
    }
}
