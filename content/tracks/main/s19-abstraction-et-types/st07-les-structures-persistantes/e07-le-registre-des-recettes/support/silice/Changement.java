package silice;

/** Ce qui distingue une recette entre deux versions du registre. */
public sealed interface Changement {
    /** Le nom de la recette concernée. */
    String nom();

    /** La recette n'existait pas dans la première version, elle existe dans la seconde. */
    record Ajout(String nom, Regle regle) implements Changement {
    }

    /** La recette existait dans la première version (avec cette règle), pas dans la seconde. */
    record Retrait(String nom, Regle regle) implements Changement {
    }

    /** La recette existe dans les deux versions, avec deux règles différentes. */
    record Modification(String nom, Regle avant, Regle apres) implements Changement {
    }
}
