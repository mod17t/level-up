package silice;

import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class Campagne {
    private Campagne() {
    }

    public static Resultat mesurer(Banc banc, List<String> positions) {
        Map<String, Integer> mesures = new LinkedHashMap<>();
        List<String> echecs = new ArrayList<>();
        for (String position : positions) {
            try (Sonde sonde = banc.ouvrir(position)) {
                mesures.put(position, sonde.mesurer());
            } catch (IOException | IllegalStateException e) {
                echecs.add(position + " : " + e.getMessage());
            }
        }
        return new Resultat(mesures, echecs);
    }
}
