package silice;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class TriDesPuces {
    private static final Comparator<Puce> PODIUM = Comparator.comparingInt(Puce::frequence).reversed()
        .thenComparingInt(Puce::consommation)
        .thenComparing(Puce::id);

    private TriDesPuces() {
    }

    /** Une puce et la température de sa dernière mesure. */
    private record Mesure(Puce puce, int temperature) {
    }

    public static Rapport trier(List<String> lignes, int temperatureMax) throws JournalIllisibleException {
        Map<String, Mesure> dernieres = new HashMap<>();
        List<Integer> invalides = new ArrayList<>();
        int nonVides = 0;
        int numero = 0;
        for (String ligne : lignes) {
            numero++;
            if (ligne.isBlank()) {
                continue;
            }
            nonVides++;
            Mesure mesure = lire(ligne);
            if (mesure == null) {
                invalides.add(numero);
            } else {
                dernieres.put(mesure.puce().id(), mesure);
            }
        }
        if (invalides.size() * 10 > nonVides) {
            throw new JournalIllisibleException(invalides.size(), nonVides);
        }

        Map<Categorie, List<String>> parCategorie = new EnumMap<>(Categorie.class);
        for (Categorie c : Categorie.values()) {
            parCategorie.put(c, new ArrayList<>());
        }
        List<Puce> premium = new ArrayList<>();
        for (Mesure m : dernieres.values()) {
            Categorie c = m.temperature() > temperatureMax ? Categorie.REBUT : m.puce().categorie();
            parCategorie.get(c).add(m.puce().id());
            if (c == Categorie.PREMIUM) {
                premium.add(m.puce());
            }
        }
        Map<Categorie, List<String>> figee = new EnumMap<>(Categorie.class);
        for (var entree : parCategorie.entrySet()) {
            List<String> ids = entree.getValue();
            ids.sort(Comparator.naturalOrder());
            figee.put(entree.getKey(), List.copyOf(ids));
        }
        List<String> podium = premium.stream().sorted(PODIUM).limit(3).map(Puce::id).toList();
        int total = dernieres.size();
        int bonnes = total - figee.get(Categorie.REBUT).size();
        double rendement = total == 0 ? 0.0 : Math.round(1000.0 * bonnes / total) / 10.0;
        return new Rapport(java.util.Collections.unmodifiableMap(figee), List.copyOf(invalides), podium, rendement);
    }

    /** La mesure décrite par la ligne, ou null si la ligne est invalide. */
    private static Mesure lire(String ligne) {
        String[] champs = ligne.split(";", -1);
        if (champs.length != 4) {
            return null;
        }
        try {
            Puce puce = new Puce(champs[0], Integer.parseInt(champs[1].trim()), Integer.parseInt(champs[2].trim()));
            return new Mesure(puce, Integer.parseInt(champs[3].trim()));
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
