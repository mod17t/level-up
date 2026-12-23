package silice;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RapportDeLotLimitesTest {
    @Test
    void ordreDesCategories() {
        List<Puce> lot = List.of(new Puce("W3-1", 1000, 900), new Puce("W3-2", 1900, 900), new Puce("W3-3", 3300, 900));
        assertEquals(List.of(Categorie.PREMIUM, Categorie.ECO, Categorie.REBUT), new ArrayList<>(RapportDeLot.moyenneParCategorie(lot).keySet()),
            "Les catégories présentes suivent l'ordre de l'enum ; les absentes ne figurent pas.");
    }

    @Test
    void moyenneDecimale() {
        List<Puce> lot = List.of(new Puce("W4-1", 3200, 900), new Puce("W4-2", 3201, 900));
        assertEquals(3200.5, RapportDeLot.moyenneParCategorie(lot).get(Categorie.PREMIUM), 1e-9, "La moyenne est décimale.");
    }

    @Test
    void aucunePremium() {
        assertEquals("", RapportDeLot.identifiantsPremium(List.of(new Puce("W5-1", 2000, 900))), "Sans puce PREMIUM, la chaîne est vide.");
    }

    @Test
    void premiumGourmandeExclue() {
        assertEquals("W5-3", RapportDeLot.identifiantsPremium(List.of(new Puce("W5-2", 3600, 5200), new Puce("W5-3", 3300, 900))), "Une puce rapide mais trop gourmande n'est pas PREMIUM.");
    }

    @Test
    void lotVide() {
        assertEquals(Optional.empty(), RapportDeLot.plusEfficace(List.of()), "Un lot vide n'a pas de puce la plus efficace.");
        assertTrue(RapportDeLot.moyenneParCategorie(List.of()).isEmpty(), "Un lot vide n'a aucune moyenne.");
    }

    @Test
    void egaliteDEfficacite() {
        List<Puce> lot = List.of(new Puce("W6-9", 2000, 1000), new Puce("W6-1", 3000, 1500), new Puce("W6-5", 1000, 500));
        assertEquals("W6-9", RapportDeLot.plusEfficace(lot).orElseThrow().id(), "À efficacité égale, la première puce du lot l'emporte.");
    }

    @Test
    void plaquettesTriees() {
        List<Puce> lot = List.of(new Puce("W9-1", 2000, 900), new Puce("W10-1", 2000, 900), new Puce("W1-1", 2000, 900), new Puce("W9-2", 2000, 900));
        assertEquals(List.of("W1", "W10", "W9"), new ArrayList<>(RapportDeLot.parPlaquette(lot).keySet()), "Les plaquettes sont triées par ordre alphabétique.");
        assertEquals(2L, RapportDeLot.parPlaquette(lot).get("W9"), "Les puces d'une même plaquette sont comptées ensemble.");
    }

    @Test
    void identifiantAvecPlusieursTirets() {
        assertEquals(1L, RapportDeLot.parPlaquette(List.of(new Puce("W7-A-3", 2000, 900))).get("W7"), "La plaquette s'arrête au premier tiret.");
    }

    @Test
    void frequencesDistinctes() {
        List<Puce> lot = List.of(new Puce("W8-1", 3000, 900), new Puce("W8-2", 3200, 900), new Puce("W8-3", 3000, 900), new Puce("W8-4", 2999, 900), new Puce("W8-5", 3100, 900));
        assertEquals(List.of(3200, 3100, 3000), RapportDeLot.frequencesDistinctes(lot, 3000), "Fréquences distinctes, seuil inclus, de la plus haute à la plus basse.");
    }
}
