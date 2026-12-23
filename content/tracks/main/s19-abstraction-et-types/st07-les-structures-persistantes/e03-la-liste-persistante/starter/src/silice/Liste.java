package silice;

import java.util.List;

/** Une liste persistante : aucune méthode ne la modifie, « modifier » renvoie une nouvelle version. */
public sealed interface Liste<T> {
    /** La liste sans élément. */
    record Vide<T>() implements Liste<T> {
    }

    /** Un premier élément, suivi du reste de la liste. */
    record Noeud<T>(T tete, Liste<T> suite) implements Liste<T> {
    }

    static <T> Liste<T> vide() {
        return new Vide<>();
    }

    /** Une nouvelle version, qui commence par l'élément : un seul nœud créé. */
    default Liste<T> ajout(T element) {
        return new Noeud<>(element, this);
    }

    /** Le nombre d'éléments. */
    default int taille() {
        int n = 0;
        Liste<T> courante = this;
        while (courante instanceof Noeud<T>(T tete, Liste<T> suite)) {
            n++;
            courante = suite;
        }
        return n;
    }

    /** L'élément à cette position (0 pour le premier). */
    default T element(int position) {
        throw new UnsupportedOperationException("à écrire");
    }

    /** Une nouvelle version où l'élément à cette position est remplacé. */
    default Liste<T> remplacer(int position, T element) {
        throw new UnsupportedOperationException("à écrire");
    }

    /** Les éléments de cette liste, puis ceux de l'autre. */
    default Liste<T> suivieDe(Liste<T> autre) {
        throw new UnsupportedOperationException("à écrire");
    }

    /** Les éléments, dans l'ordre, dans une liste Java non modifiable. */
    default List<T> versListe() {
        throw new UnsupportedOperationException("à écrire");
    }
}
