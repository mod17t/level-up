package silice;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

/**
 * Un dictionnaire persistant : aucune méthode ne le modifie, « modifier » renvoie une nouvelle version.
 * Invariant : pour chaque nœud, les clés de gauche sont plus petites que la sienne, celles de droite plus
 * grandes ; taille est le nombre de nœuds de l'arbre.
 */
public final class Dictionnaire<V> {
    private sealed interface Arbre<V> {
    }

    private record Vide<V>() implements Arbre<V> {
    }

    private record Noeud<V>(Arbre<V> gauche, String cle, V valeur, Arbre<V> droite) implements Arbre<V> {
    }

    private final Arbre<V> racine;
    private final int taille;

    private Dictionnaire(Arbre<V> racine, int taille) {
        this.racine = racine;
        this.taille = taille;
    }

    public static <V> Dictionnaire<V> vide() {
        return new Dictionnaire<>(new Vide<>(), 0);
    }

    public int taille() {
        return taille;
    }

    public Optional<V> chercher(String cle) {
        Arbre<V> arbre = racine;
        while (arbre instanceof Noeud<V> n) {
            int ordre = cle.compareTo(n.cle());
            if (ordre == 0) {
                return Optional.of(n.valeur());
            }
            arbre = ordre < 0 ? n.gauche() : n.droite();
        }
        return Optional.empty();
    }

    public Dictionnaire<V> avec(String cle, V valeur) {
        if (cle == null || valeur == null) {
            throw new IllegalArgumentException("clé ou valeur null");
        }
        Optional<V> ancienne = chercher(cle);
        if (ancienne.isPresent() && ancienne.get().equals(valeur)) {
            return this;
        }
        return new Dictionnaire<>(poser(racine, cle, valeur), ancienne.isPresent() ? taille : taille + 1);
    }

    public Dictionnaire<V> sans(String cle) {
        if (chercher(cle).isEmpty()) {
            return this;
        }
        return new Dictionnaire<>(retirer(racine, cle), taille - 1);
    }

    public List<String> cles() {
        List<String> cles = new ArrayList<>(taille);
        ranger(racine, cles);
        return Collections.unmodifiableList(cles);
    }

    private static <V> Arbre<V> poser(Arbre<V> arbre, String cle, V valeur) {
        return switch (arbre) {
            case Vide<V> vide -> new Noeud<>(vide, cle, valeur, vide);
            case Noeud<V> n -> {
                int ordre = cle.compareTo(n.cle());
                if (ordre < 0) {
                    yield new Noeud<>(poser(n.gauche(), cle, valeur), n.cle(), n.valeur(), n.droite());
                }
                if (ordre > 0) {
                    yield new Noeud<>(n.gauche(), n.cle(), n.valeur(), poser(n.droite(), cle, valeur));
                }
                yield new Noeud<>(n.gauche(), cle, valeur, n.droite());
            }
        };
    }

    private static <V> Arbre<V> retirer(Arbre<V> arbre, String cle) {
        return switch (arbre) {
            case Vide<V> vide -> vide;
            case Noeud<V> n -> {
                int ordre = cle.compareTo(n.cle());
                if (ordre < 0) {
                    yield new Noeud<>(retirer(n.gauche(), cle), n.cle(), n.valeur(), n.droite());
                }
                if (ordre > 0) {
                    yield new Noeud<>(n.gauche(), n.cle(), n.valeur(), retirer(n.droite(), cle));
                }
                yield reunir(n.gauche(), n.droite());
            }
        };
    }

    /** Un arbre avec les clés des deux, celles de gauche étant toutes plus petites que celles de droite. */
    private static <V> Arbre<V> reunir(Arbre<V> gauche, Arbre<V> droite) {
        if (gauche instanceof Vide<V>) {
            return droite;
        }
        if (!(droite instanceof Noeud<V> n)) {
            return gauche;
        }
        while (n.gauche() instanceof Noeud<V> plusPetit) {
            n = plusPetit;
        }
        return new Noeud<>(gauche, n.cle(), n.valeur(), retirer(droite, n.cle()));
    }

    private static <V> void ranger(Arbre<V> arbre, List<String> cles) {
        if (arbre instanceof Noeud<V> n) {
            ranger(n.gauche(), cles);
            cles.add(n.cle());
            ranger(n.droite(), cles);
        }
    }
}
