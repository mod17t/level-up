package silice;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

/**
 * Le dictionnaire persistant de l'exercice précédent, avec un équilibrage : quand un côté d'un nœud devient trop
 * haut, on le fait pivoter. Même si les clés arrivent dans l'ordre alphabétique, la hauteur reste petite.
 * Invariant : les clés de gauche sont plus petites, celles de droite plus grandes, et les hauteurs des deux
 * côtés d'un nœud diffèrent d'au plus 1.
 */
public final class Dictionnaire<V> {
    private record Noeud<V>(Noeud<V> gauche, String cle, V valeur, Noeud<V> droite, int hauteur) {
    }

    private final Noeud<V> racine;
    private final int taille;

    private Dictionnaire(Noeud<V> racine, int taille) {
        this.racine = racine;
        this.taille = taille;
    }

    /** Le dictionnaire sans aucune clé. */
    public static <V> Dictionnaire<V> vide() {
        return new Dictionnaire<>(null, 0);
    }

    /** Le nombre de clés. */
    public int taille() {
        return taille;
    }

    /** La valeur associée à la clé, ou un Optional vide. */
    public Optional<V> chercher(String cle) {
        Noeud<V> n = racine;
        while (n != null) {
            int ordre = cle.compareTo(n.cle);
            if (ordre == 0) {
                return Optional.of(n.valeur);
            }
            n = ordre < 0 ? n.gauche : n.droite;
        }
        return Optional.empty();
    }

    /** Une version où la clé a cette valeur ; la même version si elle l'a déjà. */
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

    /** Une version sans cette clé ; la même version si la clé est absente. */
    public Dictionnaire<V> sans(String cle) {
        return chercher(cle).isEmpty() ? this : new Dictionnaire<>(retirer(racine, cle), taille - 1);
    }

    /** Les clés, par ordre alphabétique, dans une liste non modifiable. */
    public List<String> cles() {
        List<String> cles = new ArrayList<>(taille);
        ranger(racine, cles);
        return Collections.unmodifiableList(cles);
    }

    private static int hauteur(Noeud<?> n) {
        return n == null ? 0 : n.hauteur;
    }

    private static <V> Noeud<V> noeud(Noeud<V> gauche, String cle, V valeur, Noeud<V> droite) {
        return new Noeud<>(gauche, cle, valeur, droite, 1 + Math.max(hauteur(gauche), hauteur(droite)));
    }

    /** Comme noeud, mais rétablit l'équilibre si un côté dépasse l'autre de 2. */
    private static <V> Noeud<V> equilibre(Noeud<V> g, String cle, V valeur, Noeud<V> d) {
        if (hauteur(g) > hauteur(d) + 1) {
            if (hauteur(g.gauche) >= hauteur(g.droite)) {
                return noeud(g.gauche, g.cle, g.valeur, noeud(g.droite, cle, valeur, d));
            }
            Noeud<V> m = g.droite;
            return noeud(noeud(g.gauche, g.cle, g.valeur, m.gauche), m.cle, m.valeur, noeud(m.droite, cle, valeur, d));
        }
        if (hauteur(d) > hauteur(g) + 1) {
            if (hauteur(d.droite) >= hauteur(d.gauche)) {
                return noeud(noeud(g, cle, valeur, d.gauche), d.cle, d.valeur, d.droite);
            }
            Noeud<V> m = d.gauche;
            return noeud(noeud(g, cle, valeur, m.gauche), m.cle, m.valeur, noeud(m.droite, d.cle, d.valeur, d.droite));
        }
        return noeud(g, cle, valeur, d);
    }

    private static <V> Noeud<V> poser(Noeud<V> n, String cle, V valeur) {
        if (n == null) {
            return noeud(null, cle, valeur, null);
        }
        int ordre = cle.compareTo(n.cle);
        if (ordre == 0) {
            return noeud(n.gauche, cle, valeur, n.droite);
        }
        return ordre < 0
            ? equilibre(poser(n.gauche, cle, valeur), n.cle, n.valeur, n.droite)
            : equilibre(n.gauche, n.cle, n.valeur, poser(n.droite, cle, valeur));
    }

    private static <V> Noeud<V> retirer(Noeud<V> n, String cle) {
        int ordre = cle.compareTo(n.cle);
        if (ordre < 0) {
            return equilibre(retirer(n.gauche, cle), n.cle, n.valeur, n.droite);
        }
        if (ordre > 0) {
            return equilibre(n.gauche, n.cle, n.valeur, retirer(n.droite, cle));
        }
        if (n.gauche == null) {
            return n.droite;
        }
        if (n.droite == null) {
            return n.gauche;
        }
        Noeud<V> suivant = n.droite;
        while (suivant.gauche != null) {
            suivant = suivant.gauche;
        }
        return equilibre(n.gauche, suivant.cle, suivant.valeur, retirer(n.droite, suivant.cle));
    }

    private static <V> void ranger(Noeud<V> n, List<String> cles) {
        if (n != null) {
            ranger(n.gauche, cles);
            cles.add(n.cle);
            ranger(n.droite, cles);
        }
    }
}
