package silice;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RecetteImmuableTest {
    private static final Map<Categorie, Integer> BASE = Map.of(Categorie.PREMIUM, 3200, Categorie.ECO, 1900);

    @Test
    void mapDeLAppelant() {
        Map<Categorie, Integer> recue = new HashMap<>(BASE);
        Recette recette = new Recette("matin", recue);
        recue.put(Categorie.PREMIUM, 9000);
        recue.remove(Categorie.ECO);
        recue.put(Categorie.STANDARD, 2500);
        assertEquals(BASE, recette.frequencesMin(), "Modifier la map donnée au constructeur ne doit pas changer la recette.");
        assertEquals(3200, recette.frequenceMin(Categorie.PREMIUM), "La recette garde la fréquence reçue à sa construction.");
    }

    @Test
    void mapRendueNonModifiable() {
        Recette recette = new Recette("matin", new HashMap<>(BASE));
        assertThrows(UnsupportedOperationException.class, () -> recette.frequencesMin().put(Categorie.REBUT, 10), "La map renvoyée doit refuser un ajout.");
        assertThrows(UnsupportedOperationException.class, () -> recette.frequencesMin().remove(Categorie.ECO), "La map renvoyée doit refuser un retrait.");
        Recette ajustee = recette.avecFrequence(Categorie.ECO, 2000);
        assertThrows(UnsupportedOperationException.class, () -> ajustee.frequencesMin().clear(), "La map d'une recette ajustée doit être protégée elle aussi.");
    }

    @Test
    void verificationsDuConstructeur() {
        var sansNom = assertThrows(IllegalArgumentException.class, () -> new Recette(null, Map.of()), "Un nom absent est refusé.");
        assertEquals("nom vide", sansNom.getMessage(), "Le message d'un nom absent est celui de l'énoncé.");
        var nulle = assertThrows(IllegalArgumentException.class, () -> new Recette("nuit", Map.of(Categorie.ECO, 0)), "Une fréquence nulle est refusée.");
        assertEquals("fréquence invalide : 0", nulle.getMessage(), "Le message affiche la fréquence refusée.");
        assertThrows(IllegalArgumentException.class, () -> new Recette("nuit", Map.of(Categorie.PREMIUM, 3200, Categorie.ECO, -5)), "Toutes les fréquences sont vérifiées, pas seulement une.");
        var deux = assertThrows(IllegalArgumentException.class, () -> new Recette("", Map.of(Categorie.ECO, -5)), "Une recette doublement fausse est refusée.");
        assertEquals("nom vide", deux.getMessage(), "Le nom est vérifié avant les fréquences.");
        assertDoesNotThrow(() -> new Recette("nuit", new HashMap<>()), "Une map vide est permise.");
    }

    @Test
    void recetteDeDepartIntacte() {
        Recette recette = new Recette("matin", new HashMap<>(BASE));
        recette.avecNom("soir");
        recette.avecFrequence(Categorie.STANDARD, 2700);
        recette.avecFrequence(Categorie.PREMIUM, 3500);
        recette.sansFrequence(Categorie.ECO);
        assertEquals(new Recette("matin", BASE), recette, "Les méthodes « avec » et « sans » laissent la recette de départ intacte.");
    }

    @Test
    void nouvellesRecettes() {
        Recette recette = new Recette("matin", new HashMap<>(BASE));
        assertEquals(new Recette("soir", BASE), recette.avecNom("soir"), "avecNom ne change que le nom.");
        assertEquals(new Recette("matin", Map.of(Categorie.PREMIUM, 3200, Categorie.ECO, 1900, Categorie.STANDARD, 2700)), recette.avecFrequence(Categorie.STANDARD, 2700),
            "avecFrequence ajoute une catégorie que la recette ne fixait pas.");
        assertEquals(new Recette("matin", Map.of(Categorie.PREMIUM, 3500, Categorie.ECO, 1900)), recette.avecFrequence(Categorie.PREMIUM, 3500),
            "avecFrequence remplace une fréquence déjà fixée, sans toucher aux autres.");
        assertEquals(new Recette("matin", Map.of(Categorie.PREMIUM, 3200)), recette.sansFrequence(Categorie.ECO), "sansFrequence retire une seule catégorie.");
        assertEquals(recette, recette.sansFrequence(Categorie.REBUT), "Retirer une catégorie que la recette ne fixe pas donne une recette égale.");
        assertEquals(new Recette("matin", Map.of()), recette.sansFrequence(Categorie.ECO).sansFrequence(Categorie.PREMIUM), "On peut retirer toutes les catégories.");
        assertEquals(new Recette("libre", Map.of(Categorie.ECO, 1850)), new Recette("libre", Map.of()).avecFrequence(Categorie.ECO, 1850), "On peut partir d'une recette qui ne fixe rien.");
    }

    @Test
    void reglesGardeesParLesEvolutions() {
        Recette recette = new Recette("matin", new HashMap<>(BASE));
        var nom = assertThrows(IllegalArgumentException.class, () -> recette.avecNom("  "), "avecNom refuse un nom vide.");
        assertEquals("nom vide", nom.getMessage(), "avecNom donne le même message que le constructeur.");
        var mhz = assertThrows(IllegalArgumentException.class, () -> recette.avecFrequence(Categorie.ECO, -1), "avecFrequence refuse une fréquence négative.");
        assertEquals("fréquence invalide : -1", mhz.getMessage(), "avecFrequence donne le même message que le constructeur.");
        assertEquals(new Recette("matin", BASE), recette, "Un ajustement refusé ne laisse aucune trace.");
    }

    @Test
    void cleSure() {
        Map<Categorie, Integer> recue = new HashMap<>(BASE);
        Recette recette = new Recette("matin", recue);
        Set<Recette> publiees = new HashSet<>(Set.of(recette));
        recue.put(Categorie.ECO, 1000);
        recette.avecFrequence(Categorie.ECO, 2100);
        assertTrue(publiees.contains(recette), "Une recette rangée dans un ensemble s'y retrouve toujours.");
        assertTrue(publiees.contains(new Recette("matin", BASE)), "Une recette égale retrouve la recette rangée.");
    }
}
