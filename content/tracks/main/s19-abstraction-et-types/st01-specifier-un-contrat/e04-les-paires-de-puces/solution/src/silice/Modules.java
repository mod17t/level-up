package silice;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** L'assemblage des modules à deux puces. */
public final class Modules {
    private Modules() {
    }

    /**
     * Répartit les puces en paires compatibles et en puces seules.
     *
     * Deux puces sont compatibles si aucune n'est au REBUT et si l'écart entre leurs fréquences ne dépasse pas
     * « ecartMax » (borne comprise).
     *
     * Exige : la liste n'est pas null et ne contient pas null.
     *
     * Garantit :
     * - chaque puce reçue figure à un seul endroit du résultat, dans une paire ou parmi les seules, et le
     *   résultat ne contient aucune autre puce ;
     * - les deux puces d'une paire sont compatibles ;
     * - deux puces restées seules ne sont jamais compatibles entre elles ;
     * - la liste reçue n'est pas modifiée ; elle peut être non modifiable.
     *
     * Lève IllegalArgumentException :
     * - « écart invalide : <écart> » si ecartMax est négatif ;
     * - « puce en double : <identifiant> » si plusieurs puces ont le même identifiant ; s'il y a plusieurs
     *   identifiants en double, le message nomme l'un d'eux.
     *
     * Non précisé : l'ordre des paires, des puces dans une paire et des puces seules ; quelles paires sont
     * formées, et combien, quand plusieurs réponses respectent le contrat ; si les listes renvoyées sont
     * modifiables ; quelle faute est signalée quand il y en a deux.
     */
    public static Appariement apparier(List<Puce> puces, int ecartMax) {
        if (ecartMax < 0) {
            throw new IllegalArgumentException("écart invalide : " + ecartMax);
        }
        Set<String> vus = new HashSet<>();
        List<Puce> candidates = new ArrayList<>();
        List<Puce> seules = new ArrayList<>();
        for (Puce puce : puces) {
            if (!vus.add(puce.id())) {
                throw new IllegalArgumentException("puce en double : " + puce.id());
            }
            if (puce.categorie() == Categorie.REBUT) {
                seules.add(puce);
            } else {
                candidates.add(puce);
            }
        }
        candidates.sort(Comparator.comparingInt(Puce::frequence));
        List<Paire> paires = new ArrayList<>();
        int i = 0;
        while (i < candidates.size()) {
            Puce puce = candidates.get(i);
            if (i + 1 < candidates.size() && candidates.get(i + 1).frequence() - puce.frequence() <= ecartMax) {
                paires.add(new Paire(puce, candidates.get(i + 1)));
                i += 2;
            } else {
                seules.add(puce);
                i++;
            }
        }
        return new Appariement(paires, seules);
    }
}
