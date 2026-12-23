package silice;

import java.util.ArrayList;
import java.util.Collections;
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
        Liste<T> courante = this;
        int restant = position;
        while (restant >= 0 && courante instanceof Noeud<T>(T tete, Liste<T> suite)) {
            if (restant == 0) {
                return tete;
            }
            restant--;
            courante = suite;
        }
        throw new IndexOutOfBoundsException("position invalide : " + position);
    }

    /** Une nouvelle version où l'élément à cette position est remplacé. */
    default Liste<T> remplacer(int position, T element) {
        List<T> debut = new ArrayList<>();
        Liste<T> courante = this;
        while (position >= 0 && courante instanceof Noeud<T>(T tete, Liste<T> suite)) {
            if (debut.size() == position) {
                return precedee(debut, suite.ajout(element));
            }
            debut.add(tete);
            courante = suite;
        }
        throw new IndexOutOfBoundsException("position invalide : " + position);
    }

    /** Les éléments de cette liste, puis ceux de l'autre. */
    default Liste<T> suivieDe(Liste<T> autre) {
        return precedee(versListe(), autre);
    }

    /** Les éléments, dans l'ordre, dans une liste Java non modifiable. */
    default List<T> versListe() {
        List<T> elements = new ArrayList<>();
        Liste<T> courante = this;
        while (courante instanceof Noeud<T>(T tete, Liste<T> suite)) {
            elements.add(tete);
            courante = suite;
        }
        return Collections.unmodifiableList(elements);
    }

    /** Pose les éléments devant la fin, du dernier au premier ; la fin est partagée. */
    private static <T> Liste<T> precedee(List<T> debut, Liste<T> fin) {
        Liste<T> resultat = fin;
        for (int i = debut.size() - 1; i >= 0; i--) {
            resultat = resultat.ajout(debut.get(i));
        }
        return resultat;
    }
}
