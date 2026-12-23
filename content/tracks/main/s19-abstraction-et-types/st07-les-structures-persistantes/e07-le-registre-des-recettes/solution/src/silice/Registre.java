package silice;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.SortedSet;
import java.util.TreeSet;

/**
 * Le registre des recettes : chaque publication ou retrait crée une version, et toutes restent lisibles.
 * Abstraction : versions.get(v) est l'association nom → règle en vigueur à la version v.
 * Invariant : versions.get(0) est vide ; on ajoute des versions à la fin, on n'en change et n'en retire jamais ;
 * toutes les règles rangées sont simplifiées.
 */
public final class Registre {
    private final List<Dictionnaire<Regle>> versions = new ArrayList<>();

    public Registre() {
        versions.add(Dictionnaire.vide());
    }

    public int version() {
        return versions.size() - 1;
    }

    public int publier(String nom, Regle regle) {
        if (nom == null || nom.isBlank()) {
            throw new IllegalArgumentException("nom vide");
        }
        if (regle == null) {
            throw new IllegalArgumentException("règle absente");
        }
        Regle simple = Regles.simplifier(regle);
        Dictionnaire<Regle> actuelle = recettes(version());
        if (actuelle.chercher(nom).equals(Optional.of(simple))) {
            return version();
        }
        return enregistrer(actuelle.avec(nom, simple));
    }

    public int retirer(String nom) {
        Dictionnaire<Regle> actuelle = recettes(version());
        exiger(nom, actuelle);
        return enregistrer(actuelle.sans(nom));
    }

    public int retablir(int version) {
        return enregistrer(recettes(version));
    }

    public Optional<Regle> regle(String nom, int version) {
        return recettes(version).chercher(nom);
    }

    public List<String> noms(int version) {
        return recettes(version).cles();
    }

    public boolean accepte(String nom, int version, Puce puce) {
        return Regles.accepte(exiger(nom, recettes(version)), puce);
    }

    public List<Changement> differences(int de, int a) {
        Dictionnaire<Regle> premiere = recettes(de);
        Dictionnaire<Regle> seconde = recettes(a);
        if (premiere == seconde) {
            return List.of();
        }
        SortedSet<String> noms = new TreeSet<>(premiere.cles());
        noms.addAll(seconde.cles());
        List<Changement> changements = new ArrayList<>();
        for (String nom : noms) {
            Regle avant = premiere.chercher(nom).orElse(null);
            Regle apres = seconde.chercher(nom).orElse(null);
            if (avant == null) {
                changements.add(new Changement.Ajout(nom, apres));
            } else if (apres == null) {
                changements.add(new Changement.Retrait(nom, avant));
            } else if (!avant.equals(apres)) {
                changements.add(new Changement.Modification(nom, avant, apres));
            }
        }
        return Collections.unmodifiableList(changements);
    }

    /** Ajoute une version à la fin et renvoie son numéro. */
    private int enregistrer(Dictionnaire<Regle> recettes) {
        versions.add(recettes);
        return version();
    }

    private Dictionnaire<Regle> recettes(int version) {
        if (version < 0 || version >= versions.size()) {
            throw new IllegalArgumentException("version inconnue : " + version);
        }
        return versions.get(version);
    }

    private static Regle exiger(String nom, Dictionnaire<Regle> recettes) {
        return recettes.chercher(nom).orElseThrow(() -> new NoSuchElementException("recette inconnue : " + nom));
    }
}
