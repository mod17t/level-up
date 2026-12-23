package silice;

import java.util.Map;
import java.util.StringJoiner;
import java.util.TreeMap;

/**
 * Un ensemble de numéros de puces, rangé par intervalles.
 *
 * Représente : l'ensemble des numéros n tels que debut <= n <= fin pour au moins une entrée (debut, fin) de la map.
 * Invariant : pour chaque entrée, 0 <= debut <= fin ; et si une entrée (d1, f1) est suivie de (d2, f2) dans l'ordre
 * des clés, il manque au moins un numéro entre elles : f1 + 1 < d2. Les intervalles sont donc triés, disjoints et
 * jamais collés : à un ensemble donné ne correspond qu'une seule map.
 */
public final class Numeros {
    /** Le début de chaque intervalle, associé à sa fin (comprise). */
    private final TreeMap<Integer, Integer> intervalles = new TreeMap<>();

    public Numeros() {
    }

    public void ajouter(int debut, int fin) {
        verifier(debut, fin);
        int nouveauDebut = debut;
        int nouvelleFin = fin;
        Map.Entry<Integer, Integer> avant = intervalles.floorEntry(debut);
        if (avant != null && avant.getValue() >= debut - 1) {
            nouveauDebut = avant.getKey();
            nouvelleFin = Math.max(nouvelleFin, avant.getValue());
        }
        Map.Entry<Integer, Integer> suivant = intervalles.higherEntry(nouveauDebut);
        while (suivant != null && suivant.getKey() - 1 <= nouvelleFin) {
            nouvelleFin = Math.max(nouvelleFin, suivant.getValue());
            intervalles.remove(suivant.getKey());
            suivant = intervalles.higherEntry(nouveauDebut);
        }
        intervalles.put(nouveauDebut, nouvelleFin);
    }

    public void retirer(int debut, int fin) {
        verifier(debut, fin);
        Map.Entry<Integer, Integer> touche = intervalles.floorEntry(fin);
        while (touche != null && touche.getValue() >= debut) {
            intervalles.remove(touche.getKey());
            if (touche.getValue() > fin) {
                intervalles.put(fin + 1, touche.getValue());
            }
            if (touche.getKey() < debut) {
                intervalles.put(touche.getKey(), debut - 1);
            }
            touche = intervalles.floorEntry(fin);
        }
    }

    public boolean contient(int numero) {
        Map.Entry<Integer, Integer> avant = intervalles.floorEntry(numero);
        return avant != null && numero <= avant.getValue();
    }

    public long taille() {
        long total = 0;
        for (Map.Entry<Integer, Integer> e : intervalles.entrySet()) {
            total += (long) e.getValue() - e.getKey() + 1;
        }
        return total;
    }

    @Override
    public boolean equals(Object autre) {
        return autre instanceof Numeros n && intervalles.equals(n.intervalles);
    }

    @Override
    public int hashCode() {
        return intervalles.hashCode();
    }

    @Override
    public String toString() {
        StringJoiner texte = new StringJoiner(", ", "{", "}");
        for (Map.Entry<Integer, Integer> e : intervalles.entrySet()) {
            texte.add(e.getKey().equals(e.getValue()) ? "" + e.getKey() : e.getKey() + "-" + e.getValue());
        }
        return texte.toString();
    }

    private static void verifier(int debut, int fin) {
        if (debut < 0 || fin < debut) {
            throw new IllegalArgumentException("plage invalide : " + debut + "-" + fin);
        }
    }
}
