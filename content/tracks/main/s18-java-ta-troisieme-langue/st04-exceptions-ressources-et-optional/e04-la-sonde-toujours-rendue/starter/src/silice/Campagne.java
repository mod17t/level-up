package silice;

import java.util.List;
import java.util.Map;

public final class Campagne {
    private Campagne() {
    }

    public static Resultat mesurer(Banc banc, List<String> positions) {
        return new Resultat(Map.of(), List.of());
    }
}
