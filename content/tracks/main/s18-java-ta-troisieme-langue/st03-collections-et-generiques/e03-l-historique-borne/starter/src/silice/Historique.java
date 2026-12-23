package silice;

import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

/** Les derniers éléments ajoutés, en nombre limité. */
public final class Historique<T> {
    private final List<T> elements = new ArrayList<>();

    public Historique(int capacite) {
        // À FAIRE
    }

    public void ajouter(T element) {
        // À FAIRE : temps constant, même quand l'historique est plein
        elements.add(element);
    }

    public List<T> elements() {
        return elements;
    }

    public int taille() {
        return elements.size();
    }

    public T plusRecent() {
        // À FAIRE
        return null;
    }

    /** La plus grande valeur de la liste. */
    public static <T> T maximum(List<T> valeurs) {
        // À FAIRE : n'accepter, dès la compilation, que des éléments qui savent se comparer
        return null;
    }
}
