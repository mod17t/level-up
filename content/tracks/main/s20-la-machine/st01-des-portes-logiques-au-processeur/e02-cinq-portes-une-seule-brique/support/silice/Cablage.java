package silice;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Vérifie qu'un circuit n'est fait que de portes NON-ET.
 *
 * On joue toutes les combinaisons des entrées. Un fil est décrit par la colonne qu'il a dans la table de vérité (un bit
 * par ligne). La colonne reçue par une porte doit être celle d'une entrée, d'une constante ou d'une porte précédente.
 */
final class Cablage {
    interface Circuit {
        boolean sortie(boolean[] entrees);
    }

    static final String CORRECT = "câblage correct";

    private Cablage() {}

    /** « câblage correct », ou la première faute trouvée. */
    static String controler(int nbEntrees, Circuit circuit) {
        int lignes = 1 << nbEntrees;
        int[][] portes = null;
        int sortie = 0;
        Set<Integer> connus = new HashSet<>(List.of(0, (1 << lignes) - 1));
        for (int e = 0; e < nbEntrees; e++) {
            int colonne = 0;
            for (int l = 0; l < lignes; l++) {
                colonne |= (l >> e & 1) << l;
            }
            connus.add(colonne);
        }
        for (int l = 0; l < lignes; l++) {
            boolean[] entrees = new boolean[nbEntrees];
            for (int e = 0; e < nbEntrees; e++) {
                entrees[e] = (l >> e & 1) == 1;
            }
            NonEt.viderJournal();
            if (circuit.sortie(entrees)) {
                sortie |= 1 << l;
            }
            List<boolean[]> journal = NonEt.journal();
            if (journal.isEmpty()) {
                return "le circuit n'utilise aucune porte NON-ET";
            }
            if (portes == null) {
                portes = new int[journal.size()][3];
            }
            if (portes.length != journal.size()) {
                return "le nombre de portes traversées change avec les entrées : un circuit fixe n'a ni if, ni opérateur qui s'arrête en route";
            }
            for (int p = 0; p < portes.length; p++) {
                for (int fil = 0; fil < 3; fil++) {
                    if (journal.get(p)[fil]) {
                        portes[p][fil] |= 1 << l;
                    }
                }
            }
        }
        for (int[] porte : portes) {
            if (!connus.contains(porte[0]) || !connus.contains(porte[1])) {
                return "une porte reçoit une valeur qui ne vient ni d'une entrée, ni d'une constante, ni d'une autre porte";
            }
            connus.add(porte[2]);
        }
        return connus.contains(sortie) ? CORRECT : "la sortie du circuit ne vient pas d'une porte NON-ET";
    }
}
