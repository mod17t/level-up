package silice;

import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.stream.Collectors;

public final class RapportDeLot {
    private RapportDeLot() {
    }

    public static Map<Categorie, Double> moyenneParCategorie(List<Puce> puces) {
        return puces.stream().collect(Collectors.groupingBy(
            Puce::categorie,
            () -> new EnumMap<>(Categorie.class),
            Collectors.averagingInt(Puce::frequence)));
    }

    public static String identifiantsPremium(List<Puce> puces) {
        return puces.stream()
            .filter(p -> p.categorie() == Categorie.PREMIUM)
            .map(Puce::id)
            .sorted()
            .collect(Collectors.joining(", "));
    }

    public static Optional<Puce> plusEfficace(List<Puce> puces) {
        return puces.stream().reduce((meilleure, p) -> p.efficacite() > meilleure.efficacite() ? p : meilleure);
    }

    public static Map<String, Long> parPlaquette(List<Puce> puces) {
        return puces.stream().collect(Collectors.groupingBy(
            p -> p.id().substring(0, p.id().indexOf('-')),
            TreeMap::new,
            Collectors.counting()));
    }

    public static List<Integer> frequencesDistinctes(List<Puce> puces, int seuil) {
        return puces.stream()
            .map(Puce::frequence)
            .filter(f -> f >= seuil)
            .distinct()
            .sorted(Comparator.reverseOrder())
            .toList();
    }
}
