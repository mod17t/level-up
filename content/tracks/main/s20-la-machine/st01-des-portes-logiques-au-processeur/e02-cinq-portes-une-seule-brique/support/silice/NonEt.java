package silice;

import java.util.ArrayList;
import java.util.List;

/** La seule porte que la fonderie sait graver. Le journal des appels sert aux tests. */
public final class NonEt {
    private static final List<boolean[]> JOURNAL = new ArrayList<>();

    private NonEt() {}

    public static boolean de(boolean a, boolean b) {
        boolean sortie = !(a && b);
        JOURNAL.add(new boolean[] {a, b, sortie});
        return sortie;
    }

    static void viderJournal() {
        JOURNAL.clear();
    }

    static List<boolean[]> journal() {
        return List.copyOf(JOURNAL);
    }
}
