package silice;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

public final class Tris {
    private static final Map<String, Comparator<Puce>> CLES = Map.of(
        "id", Comparator.comparing(Puce::id),
        "frequence", Comparator.comparingInt(Puce::frequence),
        "consommation", Comparator.comparingInt(Puce::consommation),
        "efficacite", Comparator.comparingDouble(Puce::efficacite));

    private Tris() {
    }

    public static Comparator<Puce> comparateur(List<String> description) {
        if (description.isEmpty()) {
            throw new IllegalArgumentException("aucune clé de tri");
        }
        Comparator<Puce> resultat = null;
        for (String cle : description) {
            Comparator<Puce> suivant = cle(cle.trim());
            resultat = resultat == null ? suivant : resultat.thenComparing(suivant);
        }
        return resultat;
    }

    private static Comparator<Puce> cle(String texte) {
        String[] parties = texte.split(" +");
        Comparator<Puce> base = CLES.get(parties[0]);
        if (base == null) {
            throw new IllegalArgumentException("clé de tri inconnue : " + parties[0]);
        }
        String sens = parties.length > 1 ? parties[1] : "asc";
        return switch (sens) {
            case "asc" -> base;
            case "desc" -> base.reversed();
            default -> throw new IllegalArgumentException("sens inconnu : " + sens);
        };
    }

    public static List<Puce> trier(List<Puce> puces, List<String> description) {
        List<Puce> triees = new ArrayList<>(puces);
        triees.sort(comparateur(description));
        return triees;
    }
}
