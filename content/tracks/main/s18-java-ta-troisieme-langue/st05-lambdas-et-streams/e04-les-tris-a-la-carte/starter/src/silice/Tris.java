package silice;

import java.util.Comparator;
import java.util.List;

public final class Tris {
    private Tris() {
    }

    public static Comparator<Puce> comparateur(List<String> description) {
        return (a, b) -> 0;
    }

    public static List<Puce> trier(List<Puce> puces, List<String> description) {
        return puces;
    }
}
