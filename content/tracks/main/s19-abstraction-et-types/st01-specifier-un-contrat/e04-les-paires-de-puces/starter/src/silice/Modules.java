package silice;

import java.util.List;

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
        throw new UnsupportedOperationException("à écrire");
    }
}
