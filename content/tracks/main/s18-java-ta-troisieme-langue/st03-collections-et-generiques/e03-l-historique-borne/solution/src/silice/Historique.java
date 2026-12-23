package silice;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.NoSuchElementException;

/** Les derniers éléments ajoutés, en nombre limité. */
public final class Historique<T> {
    private final int capacite;
    private final Deque<T> elements = new ArrayDeque<>();

    public Historique(int capacite) {
        if (capacite <= 0) {
            throw new IllegalArgumentException("capacité invalide : " + capacite);
        }
        this.capacite = capacite;
    }

    public void ajouter(T element) {
        if (element == null) {
            throw new IllegalArgumentException("élément null");
        }
        if (elements.size() == capacite) {
            elements.removeFirst();
        }
        elements.addLast(element);
    }

    public List<T> elements() {
        return List.copyOf(elements);
    }

    public int taille() {
        return elements.size();
    }

    public T plusRecent() {
        if (elements.isEmpty()) {
            throw new NoSuchElementException("historique vide");
        }
        return elements.peekLast();
    }

    public static <T extends Comparable<T>> T maximum(List<T> valeurs) {
        if (valeurs.isEmpty()) {
            throw new NoSuchElementException("aucune valeur");
        }
        T max = valeurs.get(0);
        for (T valeur : valeurs) {
            if (valeur.compareTo(max) > 0) {
                max = valeur;
            }
        }
        return max;
    }
}
