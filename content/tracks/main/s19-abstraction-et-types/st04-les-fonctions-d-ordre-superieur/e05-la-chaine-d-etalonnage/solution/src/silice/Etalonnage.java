package silice;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Function;
import java.util.function.Predicate;

/** Fabrique et combine des corrections : une mesure entre, une mesure corrigée sort. */
public final class Etalonnage {
    private Etalonnage() {
    }

    public static Function<Double, Double> fixer(BiFunction<Double, Double, Double> formule, double parametre) {
        return mesure -> formule.apply(parametre, mesure);
    }

    public static Function<Double, Double> si(Predicate<Double> condition, Function<Double, Double> correction) {
        return mesure -> condition.test(mesure) ? correction.apply(mesure) : mesure;
    }

    public static Function<Double, Double> enchainer(List<Function<Double, Double>> corrections) {
        Function<Double, Double> chaine = Function.identity();
        for (Function<Double, Double> correction : corrections) {
            chaine = chaine.andThen(correction);
        }
        return chaine;
    }

    public static Function<Double, Double> repeter(int fois, Function<Double, Double> correction) {
        if (fois < 0) {
            throw new IllegalArgumentException("nombre de répétitions invalide : " + fois);
        }
        return enchainer(Collections.nCopies(fois, correction));
    }

    public static List<Double> etapes(List<Function<Double, Double>> corrections, double mesure) {
        List<Double> valeurs = new ArrayList<>();
        valeurs.add(mesure);
        double courante = mesure;
        for (Function<Double, Double> correction : corrections) {
            courante = correction.apply(courante);
            valeurs.add(courante);
        }
        return valeurs;
    }
}
