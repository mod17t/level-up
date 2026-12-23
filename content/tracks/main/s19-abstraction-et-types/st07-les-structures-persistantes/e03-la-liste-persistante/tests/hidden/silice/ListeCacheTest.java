package silice;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ListeCacheTest {
    private static Liste<Integer> suite(int n) {
        Liste<Integer> liste = Liste.vide();
        for (int i = n - 1; i >= 0; i--) {
            liste = liste.ajout(i);
        }
        return liste;
    }

    @Test
    void positionsHorsBornes() {
        Liste<Integer> liste = suite(4);
        assertThrows(IndexOutOfBoundsException.class, () -> liste.element(-1), "Une position négative est refusée par element.");
        assertThrows(IndexOutOfBoundsException.class, () -> liste.element(4), "Juste après la fin, element refuse la position.");
        assertThrows(IndexOutOfBoundsException.class, () -> liste.remplacer(-1, 9), "Une position négative est refusée par remplacer.");
        assertThrows(IndexOutOfBoundsException.class, () -> liste.remplacer(4, 9), "Juste après la fin, remplacer refuse la position : il n'ajoute rien.");
        assertThrows(IndexOutOfBoundsException.class, () -> Liste.<Integer>vide().remplacer(0, 9), "Dans une liste vide, il n'y a rien à remplacer.");
        assertThrows(IndexOutOfBoundsException.class, () -> Liste.<Integer>vide().element(0), "Une liste vide n'a pas de premier élément.");
    }

    @Test
    void remplacerAuxDeuxBouts() {
        Liste<Integer> liste = suite(3);
        assertEquals(List.of(9, 1, 2), liste.remplacer(0, 9).versListe(), "Le premier élément se remplace comme les autres.");
        assertEquals(List.of(0, 1, 9), liste.remplacer(2, 9).versListe(), "Le dernier élément se remplace comme les autres.");
        assertEquals(List.of(0, 1, 2), liste.versListe(), "L'ancienne version garde ses éléments après des remplacements.");
    }

    @Test
    void remplacerPartageLaFin() {
        Liste<Integer> avant = suite(1000);
        Liste<Integer> apres = avant.remplacer(10, -1);
        assertEquals(-1, apres.element(10), "La nouvelle version contient le nouvel élément.");
        assertEquals(999, apres.element(999), "La fin de la nouvelle version est celle de l'ancienne.");
        assertTrue(Partage.objetsNouveaux(avant, apres) <= 13, "Remplacer ne recrée que les nœuds du début : ce qui suit la position est partagé.");
    }

    @Test
    void suivieDePartageLAutre() {
        Liste<Integer> debut = suite(5);
        Liste<Integer> fin = suite(1000);
        Liste<Integer> tout = debut.suivieDe(fin);
        assertEquals(1005, tout.taille(), "Bout à bout, les deux tailles s'ajoutent.");
        assertTrue(Partage.objetsNouveaux(fin, tout) <= 7, "La seconde liste est partagée : seuls les nœuds de la première sont recréés.");
        assertEquals(List.of(0, 1, 2, 3, 4), debut.versListe(), "La première liste ne change pas quand on la met bout à bout.");
        assertEquals(1000, fin.taille(), "La seconde liste ne change pas quand on la met bout à bout.");
    }

    @Test
    void suivieDeAvecUneListeVide() {
        assertEquals(List.of(0, 1), suite(2).suivieDe(Liste.vide()).versListe(), "Suivie d'une liste vide, une liste garde ses éléments.");
        assertEquals(List.of(0, 1), Liste.<Integer>vide().suivieDe(suite(2)).versListe(), "Une liste vide suivie d'une autre a les éléments de l'autre.");
    }

    @Test
    void versListeNonModifiable() {
        List<Integer> elements = suite(3).versListe();
        assertThrows(UnsupportedOperationException.class, () -> elements.add(7), "La liste Java renvoyée refuse les ajouts.");
        assertThrows(UnsupportedOperationException.class, () -> elements.set(0, 7), "La liste Java renvoyée refuse les remplacements.");
    }

    @Test
    void toutesLesVersionsDUneLongueListe() {
        Liste<Integer> courante = suite(200_000);
        assertEquals(200_000, courante.taille(), "Une longue liste se mesure sans déborder la pile.");
        assertEquals(199_999, courante.element(199_999), "On lit le dernier élément d'une longue liste.");
        assertEquals(200_000, courante.versListe().size(), "Une longue liste se convertit sans déborder la pile.");
        assertEquals(-1, courante.remplacer(199_999, -1).element(199_999), "On remplace le dernier élément d'une longue liste.");
        assertEquals(200_001, courante.suivieDe(suite(1)).taille(), "Une longue liste se met bout à bout avec une autre.");
        List<Liste<Integer>> versions = new ArrayList<>();
        for (int i = 0; i < 20_000; i++) {
            courante = courante.remplacer(i % 8, -i);
            versions.add(courante);
        }
        for (int i = 0; i < versions.size(); i += 7) {
            assertEquals(-i, versions.get(i).element(i % 8), "Chaque version garde l'élément posé à sa création.");
        }
    }
}
