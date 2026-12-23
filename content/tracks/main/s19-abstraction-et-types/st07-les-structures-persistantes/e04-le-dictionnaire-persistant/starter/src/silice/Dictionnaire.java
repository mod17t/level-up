package silice;

import java.util.List;
import java.util.Optional;

/** Un dictionnaire persistant : aucune méthode ne le modifie, « modifier » renvoie une nouvelle version. */
public final class Dictionnaire<V> {
    private Dictionnaire() {
    }

    public static <V> Dictionnaire<V> vide() {
        return new Dictionnaire<>();
    }

    public int taille() {
        throw new UnsupportedOperationException("à écrire");
    }

    public Optional<V> chercher(String cle) {
        throw new UnsupportedOperationException("à écrire");
    }

    public Dictionnaire<V> avec(String cle, V valeur) {
        throw new UnsupportedOperationException("à écrire");
    }

    public Dictionnaire<V> sans(String cle) {
        throw new UnsupportedOperationException("à écrire");
    }

    public List<String> cles() {
        throw new UnsupportedOperationException("à écrire");
    }
}
