package silice;

import java.util.ArrayList;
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
        List<T> courante = new ArrayList<>(liste);
        if (!echoue.test(courante)) {
            throw new IllegalArgumentException("la liste de départ n'échoue pas");
        }
        int taille = Math.max(1, courante.size() / 2);
        while (true) {
            boolean raccourcie = false;
            int debut = 0;
            while (debut < courante.size()) {
                List<T> essai = sansBloc(courante, debut, taille);
                if (echoue.test(essai)) {
                    courante = essai;
                    raccourcie = true;
                } else {
                    debut += taille;
                }
            }
            if (taille > 1) {
                taille /= 2;
            } else if (!raccourcie) {
                return courante;
            }
        }
    }

    /** La liste privée d'au plus « taille » éléments à partir de « debut ». */
    private static <T> List<T> sansBloc(List<T> liste, int debut, int taille) {
        List<T> reste = new ArrayList<>(liste.subList(0, debut));
        reste.addAll(liste.subList(Math.min(debut + taille, liste.size()), liste.size()));
        return reste;
    }
}
