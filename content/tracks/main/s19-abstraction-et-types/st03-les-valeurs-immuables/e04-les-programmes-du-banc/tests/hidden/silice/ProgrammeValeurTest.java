package silice;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ProgrammeValeurTest {
    private static Programme depart() {
        return Programme.initial("endurance", new ArrayList<>(List.of(2800, 3000, 3200)));
    }

    private static String message(String regle, org.junit.jupiter.api.function.Executable action) {
        return assertThrows(IllegalArgumentException.class, action, regle).getMessage();
    }

    @Test
    void listeDeLAppelant() {
        List<Integer> recue = new ArrayList<>(List.of(2800, 3000));
        Programme p = Programme.initial("endurance", recue);
        recue.set(0, 9999);
        recue.add(5);
        assertEquals(List.of(2800, 3000), p.paliers(), "Modifier la liste donnée à la création ne change pas le programme.");
        assertEquals("endurance", p.nom(), "Le nom se relit tel qu'il a été donné.");
    }

    @Test
    void listesRenduesNonModifiables() {
        Programme p = depart().decaler(10, "un").ajouter(4000, "deux");
        assertThrows(UnsupportedOperationException.class, () -> p.paliers().add(1), "La liste des paliers refuse un ajout.");
        assertThrows(UnsupportedOperationException.class, () -> p.paliers().set(0, 1), "La liste des paliers refuse un remplacement.");
        assertThrows(UnsupportedOperationException.class, () -> p.historique().add("trois"), "L'historique rendu refuse un ajout.");
        assertThrows(UnsupportedOperationException.class, () -> p.historique().remove(0), "L'historique rendu refuse un retrait.");
    }

    @Test
    void verificationsALaCreation() {
        assertEquals("nom vide", message("Un nom absent est refusé.", () -> Programme.initial(null, List.of())), "Le nom est vérifié en premier.");
        assertEquals("nom vide", message("Un nom fait d'espaces est refusé.", () -> Programme.initial("  ", List.of(3000))), "Le message d'un nom vide est celui de l'énoncé.");
        assertEquals("palier invalide : -7", message("Un palier négatif est refusé.", () -> Programme.initial("a", List.of(3000, -7, 0))),
            "Le message nomme le premier palier invalide, avant de parler de l'ordre.");
        assertEquals("palier invalide : 0", message("Un palier nul est refusé.", () -> Programme.initial("a", List.of(0, 3000))), "Un palier nul est invalide.");
        assertEquals("paliers non croissants", message("Des paliers en désordre sont refusés.", () -> Programme.initial("a", List.of(3000, 2800))), "Les paliers doivent être croissants.");
        assertEquals("paliers non croissants", message("Deux paliers égaux sont refusés.", () -> Programme.initial("a", List.of(2800, 3000, 3000))), "Les paliers doivent être strictement croissants.");
    }

    @Test
    void ajustements() {
        Programme p = depart();
        assertEquals(List.of(2700, 2800, 3000, 3200), p.ajouter(2700, "début").paliers(), "Un petit palier s'insère au début.");
        assertEquals(List.of(2800, 3000, 3100, 3200), p.ajouter(3100, "milieu").paliers(), "Un palier s'insère à sa place.");
        assertEquals(List.of(2800, 3000, 3200, 3300), p.ajouter(3300, "fin").paliers(), "Un grand palier s'insère à la fin.");
        assertEquals(List.of(2800, 3200), p.retirer(3000, "milieu").paliers(), "Le palier retiré est celui de cette fréquence, pas de ce rang.");
        assertEquals(List.of(2600, 2800, 3000), p.decaler(-200, "canicule").paliers(), "Un écart peut être négatif.");
        assertEquals("endurance", p.decaler(5, "essai").nom(), "Un ajustement garde le nom.");
        assertEquals(depart(), p, "Aucun ajustement ne change le programme de départ.");
        assertEquals(List.of(), p.historique(), "Un ajustement ne s'inscrit pas dans l'historique du programme de départ.");
    }

    @Test
    void ajustementsRefuses() {
        Programme p = Programme.initial("court", new ArrayList<>(List.of(100, 200)));
        assertEquals("motif vide", message("Un motif absent est refusé.", () -> p.retirer(999, null)), "Le motif est vérifié avant tout le reste.");
        assertEquals("motif vide", message("Un motif fait d'espaces est refusé.", () -> p.ajouter(100, " ")), "Le motif est vérifié avant le palier.");
        assertEquals("motif vide", message("Un décalage sans motif est refusé.", () -> p.decaler(1, "")), "Un décalage exige aussi un motif.");
        assertEquals("palier déjà présent : 200", message("Un palier en double est refusé.", () -> p.ajouter(200, "double")), "Le message nomme le palier déjà présent.");
        assertEquals("palier absent : 1", message("Retirer un palier inconnu est refusé.", () -> p.retirer(1, "absent")), "Le message nomme le palier absent.");
        assertEquals("palier invalide : 0", message("Descendre à zéro est refusé.", () -> p.decaler(-100, "trop bas")), "Un décalage garde les paliers valides.");
        assertEquals("palier invalide : -3", message("Ajouter un palier négatif est refusé.", () -> p.ajouter(-3, "négatif")), "Un ajout garde les paliers valides.");
        assertEquals("aucun palier", message("Retirer le dernier palier est refusé.", () -> p.retirer(100, "un").retirer(200, "deux")), "Un programme garde au moins un palier.");
        assertEquals(List.of(100, 200), p.paliers(), "Un ajustement refusé ne laisse aucune trace sur les paliers.");
        assertEquals(List.of(), p.historique(), "Un ajustement refusé ne laisse aucune trace dans l'historique.");
    }

    @Test
    void versions() {
        Programme p = depart().decaler(10, "a").decaler(20, "b").ajouter(4000, "c");
        assertEquals(depart(), p.version(0), "La version 0 est le programme initial.");
        assertEquals(List.of(), p.version(0).historique(), "Le programme initial n'a pas d'historique.");
        assertEquals(List.of(2830, 3030, 3230), p.version(2).paliers(), "Une version rend les paliers de l'époque.");
        assertEquals(List.of("a", "b"), p.version(2).historique(), "Une version rend l'historique de l'époque.");
        assertEquals(p, p.version(3), "La dernière version est le programme lui-même.");
        assertEquals(List.of("a", "b", "c"), p.version(3).historique(), "La dernière version a tout l'historique.");
        assertEquals("version inconnue : 4", message("Une version future est refusée.", () -> p.version(4)), "Le message nomme la version demandée.");
        assertEquals("version inconnue : -1", message("Une version négative est refusée.", () -> p.version(-1)), "Une version négative est inconnue.");
    }

    @Test
    void cheminsSepares() {
        Programme commun = depart().decaler(10, "commun");
        Programme jour = commun.decaler(1, "jour");
        Programme nuit = commun.decaler(2, "nuit").decaler(3, "nuit encore");
        Programme reprise = nuit.version(1).ajouter(5000, "reprise");
        assertEquals(List.of("commun"), commun.historique(), "Le programme commun ne connaît pas les ajustements suivants.");
        assertEquals(List.of("commun", "jour"), jour.historique(), "Chaque chemin garde son propre historique.");
        assertEquals(List.of("commun", "nuit", "nuit encore"), nuit.historique(), "Ajuster une ancienne version ne touche pas aux plus récentes.");
        assertEquals(List.of("commun", "reprise"), reprise.historique(), "Une ancienne version ajustée suit son propre chemin.");
        assertEquals(List.of(2810, 3010, 3210, 5000), reprise.paliers(), "L'ajustement part des paliers de l'ancienne version.");
        assertEquals(List.of(2811, 3011, 3211), jour.paliers(), "Les paliers d'un chemin ne dépendent pas de l'autre.");
    }

    @Test
    void egalite() {
        Programme p = depart();
        Programme allerRetour = p.decaler(50, "aller").decaler(-50, "retour");
        assertEquals(p, allerRetour, "L'historique ne compte pas dans l'égalité.");
        assertEquals(p.hashCode(), allerRetour.hashCode(), "Deux programmes égaux ont le même hashCode.");
        assertNotEquals(p, Programme.initial("vitesse", p.paliers()), "Un autre nom donne un autre programme.");
        assertNotEquals(p, p.decaler(1, "un"), "D'autres paliers donnent un autre programme.");
        assertFalse(p.equals(null), "Un programme n'est pas égal à null.");
        assertFalse(p.equals("endurance"), "Un programme n'est pas égal à une chaîne.");
    }

    @Test
    void cleSure() {
        Programme p = depart();
        Map<Programme, String> bancs = new HashMap<>();
        bancs.put(p, "B1, B2, B3");
        p.decaler(50, "essai");
        p.ajouter(4000, "essai");
        assertEquals("B1, B2, B3", bancs.get(p), "Un programme rangé comme clé se retrouve toujours.");
        assertEquals("B1, B2, B3", bancs.get(depart()), "Un programme égal retrouve la même entrée.");
    }
}
