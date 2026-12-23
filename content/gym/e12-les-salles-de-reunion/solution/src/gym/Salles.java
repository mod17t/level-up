package gym;

import java.util.Arrays;
import java.util.Comparator;
import java.util.PriorityQueue;

public final class Salles {
    private Salles() {
    }

    /** Nombre minimal de salles pour tenir toutes les revues {debut, fin}, fin exclue. */
    public static int minimum(int[][] revues) {
        int[][] triees = revues.clone();                       // copie du tableau : l'appelant garde son ordre
        Arrays.sort(triees, Comparator.comparingInt(r -> r[0]));
        PriorityQueue<Integer> fins = new PriorityQueue<>();  // fin de la revue en cours dans chaque salle
        for (int[] r : triees) {
            if (!fins.isEmpty() && fins.peek() <= r[0]) {
                fins.poll();                                   // la salle qui se libère le plus tôt est libre
            }
            fins.add(r[1]);
        }
        return fins.size();
    }
}
