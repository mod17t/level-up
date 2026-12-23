package silice;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.Hashtable;
import java.util.IdentityHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.WeakHashMap;
import java.util.concurrent.ConcurrentHashMap;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class TableauDeBordLimitesTest {
    @Test
    void ordreDeLEnum() {
        var nombre = TableauDeBord.parCategorie(List.of(new Puce("W2-1", 1000, 900), new Puce("W2-2", 3300, 900)));
        assertEquals(List.of(Categorie.PREMIUM, Categorie.STANDARD, Categorie.ECO, Categorie.REBUT), new ArrayList<>(nombre.keySet()),
            "La map se parcourt dans l'ordre de déclaration des catégories.");
        assertEquals(1, nombre.get(Categorie.REBUT), "Une puce trop lente est comptée au rebut.");
    }

    @Test
    void ordreGarantiAChaqueExecution() {
        Set<Class<?>> sansOrdre = Set.of(HashMap.class, Hashtable.class, ConcurrentHashMap.class, WeakHashMap.class,
            IdentityHashMap.class, Map.of(1, 1, 2, 2).getClass());
        assertFalse(sansOrdre.contains(TableauDeBord.parCategorie(List.of()).getClass()),
            "L'ordre de déclaration doit être garanti à chaque exécution : une map sans ordre garanti ne le suit que par hasard.");
    }

    @Test
    void egaliteDepartageeParIdentifiant() {
        List<Puce> lot = List.of(new Puce("W3-c", 3000, 900), new Puce("W3-a", 3000, 900), new Puce("W3-b", 3000, 900));
        assertEquals(List.of("W3-A", "W3-B", "W3-C"), TableauDeBord.plusRapides(lot, 3).stream().map(Puce::id).toList(),
            "À fréquence égale, les puces sont rangées par identifiant croissant.");
    }

    @Test
    void listeRecueIntacte() {
        List<Puce> lot = new ArrayList<>(List.of(new Puce("W4-1", 2000, 900), new Puce("W4-2", 3000, 900)));
        TableauDeBord.plusRapides(lot, 1);
        assertEquals(List.of(new Puce("W4-1", 2000, 900), new Puce("W4-2", 3000, 900)), lot, "La liste reçue n'est pas modifiée.");
        assertDoesNotThrow(() -> TableauDeBord.plusRapides(Collections.unmodifiableList(lot), 1), "Une liste non modifiable est acceptée.");
    }

    @Test
    void nPlusGrandQueLeLot() {
        List<Puce> lot = List.of(new Puce("W5-1", 2000, 900), new Puce("W5-2", 3000, 900));
        assertEquals(2, TableauDeBord.plusRapides(lot, 10).size(), "S'il y a moins de n puces, elles sont toutes renvoyées.");
        assertEquals(List.of(), TableauDeBord.plusRapides(lot, 0), "n = 0 donne une liste vide.");
    }

    @Test
    void nNegatif() {
        var e = assertThrows(IllegalArgumentException.class, () -> TableauDeBord.plusRapides(List.of(), -1), "Un n négatif est refusé.");
        assertEquals("n invalide : -1", e.getMessage(), "Le message nomme le n refusé.");
    }

    @Test
    void grosLot() {
        List<Puce> lot = Collections.nCopies(2_000_000, new Puce("W6-1", 3000, 1500));
        assertEquals(3_000_000_000L, TableauDeBord.consommationTotale(lot), "La consommation totale dépasse la limite d'un int.");
    }

    @Test
    void lotVide() {
        assertEquals(4, TableauDeBord.parCategorie(List.of()).size(), "Un lot vide a quand même ses quatre catégories.");
        assertEquals(0L, TableauDeBord.consommationTotale(List.of()), "Un lot vide ne consomme rien.");
    }
}
