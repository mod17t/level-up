package gym;

/** Les fiches utilisées le plus récemment, au plus capacite. */
public final class Cache {
    public Cache(int capacite) {
    }

    /** La valeur de la fiche, ou null ; une lecture réussie est un usage. */
    public Integer lire(String cle) {
        return null;
    }

    /** Ajoute ou remplace la fiche ; oublie la moins récente si le cache déborde. */
    public void ecrire(String cle, int valeur) {
    }

    public int taille() {
        return 0;
    }
}
