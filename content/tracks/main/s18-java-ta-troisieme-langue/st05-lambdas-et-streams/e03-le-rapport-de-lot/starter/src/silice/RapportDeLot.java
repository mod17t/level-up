package silice;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public final class RapportDeLot {
    private RapportDeLot() {
    }

    public static Map<Categorie, Double> moyenneParCategorie(List<Puce> puces) {
        return Map.of();
    }

    public static String identifiantsPremium(List<Puce> puces) {
        return null;
    }

    public static Optional<Puce> plusEfficace(List<Puce> puces) {
        return Optional.empty();
    }

    public static Map<String, Long> parPlaquette(List<Puce> puces) {
        return Map.of();
    }

    public static List<Integer> frequencesDistinctes(List<Puce> puces, int seuil) {
        return List.of();
    }
}
