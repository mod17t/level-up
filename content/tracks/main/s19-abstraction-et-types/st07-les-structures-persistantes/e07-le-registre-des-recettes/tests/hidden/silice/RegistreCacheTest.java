package silice;

import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.Random;
import java.util.TreeMap;
import org.junit.jupiter.api.Test;
import silice.Regle.Constante;
import silice.Regle.ConsommationMax;
import silice.Regle.DansCategorie;
import silice.Regle.Et;
import silice.Regle.FrequenceMin;
import silice.Regle.Non;
import silice.Regle.Ou;
import static org.junit.jupiter.api.Assertions.*;

class RegistreCacheTest {
    private static final Puce PUCE = new Puce("W1-1", 3000, 1000);

    @Test
    void registreNeuf() {
        var registre = new Registre();
        assertEquals(0, registre.version(), "Un registre neuf est à la version zéro.");
        assertEquals(List.of(), registre.noms(0), "La version zéro n'a aucune recette.");
        assertEquals(List.of(), registre.differences(0, 0), "Une version ne diffère pas d'elle-même.");
    }

    @Test
    void publicationSansEffet() {
        var registre = new Registre();
        registre.publier("a", new FrequenceMin(3000));
        int v = registre.publier("b", new ConsommationMax(900));
        assertEquals(v, registre.publier("a", new FrequenceMin(3000)), "Republier la règle en vigueur ne crée pas de version.");
        assertEquals(v, registre.publier("a", new Non(new Non(new FrequenceMin(3000)))), "Une règle qui se simplifie en la règle en vigueur ne crée pas de version.");
        assertEquals(v, registre.version(), "Le numéro de la dernière version ne bouge pas après une publication sans effet.");
        assertEquals(v + 1, registre.publier("c", new FrequenceMin(3000)), "La même règle sous un autre nom est bien une publication.");
    }

    @Test
    void retourAUneAncienneRegle() {
        var registre = new Registre();
        registre.publier("a", new FrequenceMin(3000));
        registre.publier("a", new FrequenceMin(3100));
        assertEquals(3, registre.publier("a", new FrequenceMin(3000)), "Revenir à une règle plus ancienne crée une version : elle n'était plus en vigueur.");
        assertEquals(List.of(), registre.differences(1, 3), "Une recette revenue à sa règle de départ n'est pas une différence.");
        registre.retirer("a");
        assertEquals(5, registre.publier("a", new FrequenceMin(3000)), "Republier une recette retirée crée une version.");
        assertEquals(Optional.empty(), registre.regle("a", 4), "Entre le retrait et la nouvelle publication, la recette n'existe pas.");
    }

    @Test
    void reglesSimplifieesEnProfondeur() {
        var registre = new Registre();
        var frequence = new FrequenceMin(2800);
        int v = registre.publier("a", new Ou(new Et(frequence, new Constante(false)), new Non(new Non(new Et(frequence, frequence)))));
        assertEquals(Optional.of(frequence), registre.regle("a", v), "La règle rangée est la règle simplifiée.");
        int w = registre.publier("a", new Et(new FrequenceMin(3100), new Constante(true)));
        assertEquals(List.of(new Changement.Modification("a", frequence, new FrequenceMin(3100))), registre.differences(v, w), "Les différences montrent les règles simplifiées.");
    }

    @Test
    void versionsInconnues() {
        var registre = new Registre();
        registre.publier("a", new FrequenceMin(3000));
        var e = assertThrows(IllegalArgumentException.class, () -> registre.regle("a", 2), "Lire une règle dans une version à venir est refusé.");
        assertEquals("version inconnue : 2", e.getMessage(), "Le message nomme la version refusée.");
        assertThrows(IllegalArgumentException.class, () -> registre.regle("a", -1), "Un numéro de version négatif est refusé.");
        assertThrows(IllegalArgumentException.class, () -> registre.noms(2), "La liste des noms refuse une version inconnue.");
        assertThrows(IllegalArgumentException.class, () -> registre.differences(0, 2), "La seconde version des différences doit exister.");
        assertThrows(IllegalArgumentException.class, () -> registre.differences(-1, 1), "La première version des différences doit exister.");
        assertThrows(IllegalArgumentException.class, () -> registre.differences(2, 2), "Comparer une version inconnue à elle-même est refusé aussi.");
        assertThrows(IllegalArgumentException.class, () -> registre.retablir(2), "On ne rétablit pas une version inconnue.");
        assertThrows(IllegalArgumentException.class, () -> registre.accepte("inconnue", 2, PUCE), "La version est vérifiée avant le nom de la recette.");
        assertEquals(1, registre.version(), "Un appel refusé ne crée pas de version.");
    }

    @Test
    void publicationsRefusees() {
        var registre = new Registre();
        var nom = assertThrows(IllegalArgumentException.class, () -> registre.publier("  ", new FrequenceMin(3000)), "Un nom fait d'espaces est refusé.");
        assertEquals("nom vide", nom.getMessage(), "Le message dit que le nom est vide.");
        assertThrows(IllegalArgumentException.class, () -> registre.publier(null, new FrequenceMin(3000)), "Un nom null est refusé.");
        var regle = assertThrows(IllegalArgumentException.class, () -> registre.publier("a", null), "Une règle null est refusée.");
        assertEquals("règle absente", regle.getMessage(), "Le message dit que la règle manque.");
        assertThrows(NoSuchElementException.class, () -> registre.retirer("a"), "On ne retire pas une recette qui n'existe pas.");
        assertEquals(0, registre.version(), "Une publication ou un retrait refusés ne créent pas de version.");
    }

    @Test
    void recetteInconnueALaVersionDemandee() {
        var registre = new Registre();
        registre.publier("a", new FrequenceMin(3000));
        registre.publier("b", new DansCategorie(Categorie.STANDARD));
        registre.retirer("a");
        var e = assertThrows(NoSuchElementException.class, () -> registre.accepte("a", 3, PUCE), "Juger avec une recette retirée est refusé.");
        assertEquals("recette inconnue : a", e.getMessage(), "Le message nomme la recette demandée.");
        assertThrows(NoSuchElementException.class, () -> registre.accepte("b", 1, PUCE), "Juger avec une recette pas encore publiée est refusé.");
        assertTrue(registre.accepte("a", 2, PUCE), "Avant son retrait, la recette juge encore.");
        assertTrue(registre.accepte("b", 3, PUCE), "Les autres recettes jugent toujours après un retrait.");
        assertThrows(NoSuchElementException.class, () -> registre.retirer("a"), "Une recette déjà retirée ne se retire pas deux fois, même si elle reste lisible dans le passé.");
    }

    @Test
    void retablirUneVersion() {
        var registre = new Registre();
        registre.publier("a", new FrequenceMin(3000));
        registre.publier("b", new FrequenceMin(2700));
        registre.publier("a", new FrequenceMin(3300));
        registre.retirer("b");
        assertEquals(5, registre.retablir(2), "Rétablir crée une nouvelle version et renvoie son numéro.");
        assertEquals(List.of("a", "b"), registre.noms(5), "La version rétablie a les recettes de l'ancienne.");
        assertEquals(Optional.of(new FrequenceMin(3000)), registre.regle("a", 5), "La version rétablie a les règles de l'ancienne.");
        assertEquals(List.of("a"), registre.noms(4), "Rétablir n'efface pas les versions écoulées depuis.");
        assertEquals(Optional.of(new FrequenceMin(3300)), registre.regle("a", 4), "Rétablir ne change pas les règles des versions écoulées depuis.");
        assertEquals(6, registre.retablir(5), "Rétablir crée une version même si le contenu est déjà celui-là.");
        registre.publier("c", new ConsommationMax(800));
        assertEquals(List.of("a", "b"), registre.noms(2), "Publier après un rétablissement ne touche pas à l'ancienne version.");
        registre.retablir(0);
        assertEquals(List.of(), registre.noms(registre.version()), "Rétablir la version zéro donne un registre sans recette.");
    }

    @Test
    void differencesDansLesDeuxSens() {
        var registre = new Registre();
        registre.publier("b", new FrequenceMin(3000));
        registre.publier("d", new FrequenceMin(2000));
        registre.publier("a", new FrequenceMin(1000));
        registre.publier("b", new FrequenceMin(3100));
        registre.retirer("d");
        registre.publier("e", new FrequenceMin(500));
        registre.retirer("e");
        assertEquals(List.of(
            new Changement.Retrait("a", new FrequenceMin(1000)),
            new Changement.Modification("b", new FrequenceMin(3100), new FrequenceMin(3000)),
            new Changement.Ajout("d", new FrequenceMin(2000))), registre.differences(7, 2), "On peut comparer une version récente à une ancienne : les changements se lisent dans l'ordre des arguments.");
        assertEquals(3, registre.differences(2, 7).size(), "Une recette publiée puis retirée entre les deux versions n'apparaît pas.");
    }

    @Test
    void listesNonModifiables() {
        var registre = new Registre();
        registre.publier("a", new FrequenceMin(3000));
        List<String> noms = registre.noms(1);
        List<Changement> differences = registre.differences(0, 1);
        assertThrows(UnsupportedOperationException.class, () -> noms.add("b"), "La liste des noms refuse les ajouts.");
        assertThrows(UnsupportedOperationException.class, () -> noms.remove(0), "La liste des noms refuse les retraits.");
        assertThrows(UnsupportedOperationException.class, () -> differences.remove(0), "La liste des différences refuse les retraits.");
        assertThrows(UnsupportedOperationException.class, () -> differences.add(new Changement.Ajout("b", new FrequenceMin(1))), "La liste des différences refuse les ajouts.");
    }

    @Test
    void toutesLesVersionsCommeUnModeleQuiRecopie() {
        Random hasard = new Random(1700);
        var registre = new Registre();
        List<TreeMap<String, Regle>> modele = new ArrayList<>();
        modele.add(new TreeMap<>());
        for (int i = 0; i < 600; i++) {
            TreeMap<String, Regle> suivant = new TreeMap<>(modele.get(modele.size() - 1));
            String nom = "r" + hasard.nextInt(25);
            int choix = hasard.nextInt(20);
            if (choix == 0) {
                int version = hasard.nextInt(modele.size());
                modele.add(new TreeMap<>(modele.get(version)));
                registre.retablir(version);
            } else if (choix < 7 && suivant.containsKey(nom)) {
                suivant.remove(nom);
                modele.add(suivant);
                registre.retirer(nom);
            } else {
                Regle regle = new FrequenceMin(1000 + hasard.nextInt(5));
                if (!regle.equals(suivant.put(nom, regle))) {
                    modele.add(suivant);
                }
                registre.publier(nom, regle);
            }
            assertEquals(modele.size() - 1, registre.version(), "Chaque opération crée au plus une version, et seulement si elle le doit.");
        }
        for (int v = 0; v < modele.size(); v++) {
            assertEquals(new ArrayList<>(modele.get(v).keySet()), registre.noms(v), "Chaque ancienne version garde ses noms, triés.");
            for (int n = 0; n < 25; n++) {
                assertEquals(Optional.ofNullable(modele.get(v).get("r" + n)), registre.regle("r" + n, v), "Chaque ancienne version garde ses règles.");
            }
        }
        for (int i = 0; i < 300; i++) {
            int de = hasard.nextInt(modele.size());
            int a = hasard.nextInt(modele.size());
            TreeMap<String, Regle> resultat = new TreeMap<>(modele.get(de));
            String precedent = "";
            for (Changement changement : registre.differences(de, a)) {
                assertTrue(precedent.compareTo(changement.nom()) < 0, "Les différences sont triées par nom, un nom au plus une fois.");
                precedent = changement.nom();
                switch (changement) {
                    case Changement.Ajout(String nom, Regle regle) -> assertNull(resultat.put(nom, regle), "Un ajout porte sur une recette absente de la première version.");
                    case Changement.Retrait(String nom, Regle regle) -> assertEquals(regle, resultat.remove(nom), "Un retrait donne la règle de la première version.");
                    case Changement.Modification(String nom, Regle avant, Regle apres) -> {
                        assertNotEquals(avant, apres, "Une modification porte sur deux règles différentes.");
                        assertEquals(avant, resultat.put(nom, apres), "Une modification donne d'abord la règle de la première version.");
                    }
                }
            }
            assertEquals(modele.get(a), resultat, "Appliquer les différences à la première version donne la seconde.");
        }
    }

    @Test
    void desDizainesDeMilliersDeVersions() {
        var registre = new Registre();
        int recettes = 3_000;
        List<String> noms = new ArrayList<>();
        for (int i = 0; i < recettes; i++) {
            noms.add(String.format("R%05d", i));
        }
        for (String nom : noms) {
            registre.publier(nom, new FrequenceMin(1));
        }
        assertEquals(recettes, registre.version(), "Chaque publication d'une nouvelle recette crée une version.");
        int publications = 50_000;
        for (int i = 0; i < publications; i++) {
            registre.publier(noms.get(i * 7 % recettes), new FrequenceMin(1000 + i));
        }
        for (int i = 0; i < publications; i++) {
            String nom = noms.get(i * 7 % recettes);
            int version = recettes + 1 + i;
            assertEquals(Optional.of(new FrequenceMin(1000 + i)), registre.regle(nom, version), "Chaque version garde la règle publiée à ce moment.");
            assertNotEquals(Optional.of(new FrequenceMin(1000 + i)), registre.regle(nom, version - 1), "La version précédente garde l'ancienne règle.");
        }
        for (int i = 0; i < 20; i++) {
            int version = registre.retablir(recettes + i * 2_000);
            assertEquals(recettes, registre.noms(version).size(), "Une version rétablie a toutes les recettes de l'ancienne.");
        }
        assertEquals(1, registre.differences(recettes, recettes + 1).size(), "Entre deux versions voisines, une seule recette a changé.");
    }
}
