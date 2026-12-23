package silice;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

public final class TableauDeBord {
    private TableauDeBord() {
    }

    public static Map<Categorie, Integer> parCategorie(List<Puce> puces) {
        Map<Categorie, Integer> nombre = new EnumMap<>(Categorie.class);
        for (Categorie categorie : Categorie.values()) {
            nombre.put(categorie, 0);
        }
        for (Puce puce : puces) {
            nombre.merge(puce.categorie(), 1, Integer::sum);
        }
        return nombre;
    }

    public static List<Puce> plusRapides(List<Puce> puces, int n) {
        if (n < 0) {
            throw new IllegalArgumentException("n invalide : " + n);
        }
        List<Puce> triees = new ArrayList<>(puces);
        triees.sort(Comparator.comparingInt(Puce::frequence).reversed().thenComparing(Puce::id));
        return List.copyOf(triees.subList(0, Math.min(n, triees.size())));
    }

    public static long consommationTotale(List<Puce> puces) {
        long total = 0;
        for (Puce puce : puces) {
            total += puce.consommation();
        }
        return total;
    }
}
