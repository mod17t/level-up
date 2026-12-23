package gym;

import java.util.HashMap;
import java.util.Map;

/** Les fiches utilisées le plus récemment, au plus capacite. */
public final class Cache {
    private static final class Maillon {
        final String cle;
        int valeur;
        Maillon avant;
        Maillon apres;

        Maillon(String cle, int valeur) {
            this.cle = cle;
            this.valeur = valeur;
        }
    }

    private final int capacite;
    private final Map<String, Maillon> parCle = new HashMap<>();
    /** Sentinelles : tete.apres est la plus récente, queue.avant la moins récente. */
    private final Maillon tete = new Maillon(null, 0);
    private final Maillon queue = new Maillon(null, 0);

    public Cache(int capacite) {
        this.capacite = capacite;
        tete.apres = queue;
        queue.avant = tete;
    }

    private void detacher(Maillon m) {
        m.avant.apres = m.apres;
        m.apres.avant = m.avant;
    }

    private void placerEnTete(Maillon m) {
        m.apres = tete.apres;
        m.avant = tete;
        tete.apres.avant = m;
        tete.apres = m;
    }

    /** La valeur de la fiche, ou null ; une lecture réussie est un usage. */
    public Integer lire(String cle) {
        Maillon m = parCle.get(cle);
        if (m == null) {
            return null;
        }
        detacher(m);
        placerEnTete(m);
        return m.valeur;
    }

    /** Ajoute ou remplace la fiche ; oublie la moins récente si le cache déborde. */
    public void ecrire(String cle, int valeur) {
        Maillon m = parCle.get(cle);
        if (m != null) {
            m.valeur = valeur;
            detacher(m);
            placerEnTete(m);
            return;
        }
        m = new Maillon(cle, valeur);
        parCle.put(cle, m);
        placerEnTete(m);
        if (parCle.size() > capacite) {
            Maillon ancienne = queue.avant;
            detacher(ancienne);
            parCle.remove(ancienne.cle);
        }
    }

    public int taille() {
        return parCle.size();
    }
}
