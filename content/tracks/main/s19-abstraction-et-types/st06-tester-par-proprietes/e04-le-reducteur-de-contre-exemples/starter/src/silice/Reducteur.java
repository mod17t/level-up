package silice;

import java.util.List;
import java.util.function.Predicate;

/** Réduit une entrée qui fait échouer un test jusqu'à un cas lisible. */
public final class Reducteur {
    private Reducteur() {
    }

    /**
     * Un extrait de la liste qui échoue encore, et dont aucun élément ne peut être retiré sans que l'échec
     * disparaisse. L'extrait garde l'ordre de la liste, qui n'est pas modifiée.
     */
    public static <T> List<T> reduire(List<T> liste, Predicate<List<T>> echoue) {
        // À FAIRE
        return liste;
    }
}
