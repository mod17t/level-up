package silice;

import java.util.List;
import java.util.Optional;

/** Le registre des recettes : chaque publication ou retrait crée une version, et toutes restent lisibles. */
public final class Registre {
    public int version() {
        throw new UnsupportedOperationException("à écrire");
    }

    public int publier(String nom, Regle regle) {
        throw new UnsupportedOperationException("à écrire");
    }

    public int retirer(String nom) {
        throw new UnsupportedOperationException("à écrire");
    }

    public int retablir(int version) {
        throw new UnsupportedOperationException("à écrire");
    }

    public Optional<Regle> regle(String nom, int version) {
        throw new UnsupportedOperationException("à écrire");
    }

    public List<String> noms(int version) {
        throw new UnsupportedOperationException("à écrire");
    }

    public boolean accepte(String nom, int version, Puce puce) {
        throw new UnsupportedOperationException("à écrire");
    }

    public List<Changement> differences(int de, int a) {
        throw new UnsupportedOperationException("à écrire");
    }
}
