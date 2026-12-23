// mutant: « plusSobres » renvoie plusieurs fois la même puce
package silice;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/** Recherches dans une liste de puces mesurées par le banc. */
public final class Recherche {
    private Recherche() {
    }

    /**
     * Renvoie l'indice d'une puce de la liste dont l'identifiant est « id », ou -1 s'il n'y en a aucune.
     * Une même puce peut figurer plusieurs fois dans la liste (mesures répétées) : le contrat ne dit pas
     * lequel de ses indices est alors renvoyé.
     *
     * Exige : « id » est en majuscules et sans espace autour, comme les identifiants de Puce.
     * La liste reçue n'est pas modifiée.
     */
    public static int position(List<Puce> puces, String id) {
        int n = puces.size();
        for (int k = 0; k < n; k++) {
            int i = (n / 2 + k) % n;
            if (puces.get(i).id().equals(id)) {
                return i;
            }
        }
        return -1;
    }

    /**
     * Renvoie n puces de la liste, toutes différentes, parmi les plus sobres : aucune puce laissée de côté ne
     * consomme strictement moins qu'une puce renvoyée. Le contrat ne dit ni l'ordre des puces renvoyées, ni
     * lesquelles sont choisies à consommation égale.
     *
     * Exige : les puces de la liste ont toutes des identifiants différents.
     * Lève IllegalArgumentException si n est négatif ou dépasse la taille de la liste.
     * La liste reçue n'est pas modifiée.
     */
    public static List<Puce> plusSobres(List<Puce> puces, int n) {
        if (n < 0 || n > puces.size()) {
            throw new IllegalArgumentException("nombre invalide : " + n);
        }
        Map<String, Puce> parId = new TreeMap<>();
        for (Puce puce : puces) {
            parId.put(puce.id(), puce);
        }
        List<Puce> rangees = new ArrayList<>(parId.values());
        rangees.sort(Comparator.comparingInt(Puce::consommation).reversed());
        List<Puce> choisies = new ArrayList<>();
        for (int k = 0; k < n; k++) {
            choisies.add(rangees.get(rangees.size() - 1));
        }
        return List.copyOf(choisies);
    }
}
