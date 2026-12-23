package silice;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class SimplifierLimitesTest {
    private static final Regle OUI = new Regle.Constante(true);
    private static final Regle JAMAIS = new Regle.Constante(false);
    private static final Regle A = new Regle.FrequenceMin(3000);
    private static final Regle B = new Regle.ConsommationMax(1500);
    private static final Regle C = new Regle.DansCategorie(Categorie.ECO);

    private static Regle non(Regle r) {
        return new Regle.Non(r);
    }

    private static Regle et(Regle g, Regle d) {
        return new Regle.Et(g, d);
    }

    private static Regle ou(Regle g, Regle d) {
        return new Regle.Ou(g, d);
    }

    @Test
    void feuillesInchangees() {
        for (Regle feuille : new Regle[] {OUI, JAMAIS, A, B, C}) {
            assertEquals(feuille, Regles.simplifier(feuille), "Une feuille est déjà simplifiée.");
        }
    }

    @Test
    void negationDUneConstante() {
        assertEquals(JAMAIS, Regles.simplifier(non(OUI)), "La négation d'une constante est la constante opposée.");
        assertEquals(OUI, Regles.simplifier(non(JAMAIS)), "La négation d'une constante est la constante opposée.");
    }

    @Test
    void negationsImpaires() {
        assertEquals(non(A), Regles.simplifier(non(non(non(A)))), "Un nombre impair de négations en laisse une seule.");
        assertEquals(non(et(A, B)), Regles.simplifier(non(et(A, B))), "La négation d'une combinaison reste une négation : elle n'est pas distribuée.");
    }

    @Test
    void etAvecUneConstante() {
        assertEquals(JAMAIS, Regles.simplifier(et(JAMAIS, A)), "Un Et dont le côté gauche refuse tout refuse tout.");
        assertEquals(JAMAIS, Regles.simplifier(et(A, JAMAIS)), "Un Et dont le côté droit refuse tout refuse tout.");
        assertEquals(A, Regles.simplifier(et(OUI, A)), "Un côté gauche qui accepte tout disparaît d'un Et.");
        assertEquals(A, Regles.simplifier(et(A, OUI)), "Un côté droit qui accepte tout disparaît d'un Et.");
    }

    @Test
    void ouAvecUneConstante() {
        assertEquals(OUI, Regles.simplifier(ou(OUI, A)), "Un Ou dont le côté gauche accepte tout accepte tout.");
        assertEquals(OUI, Regles.simplifier(ou(A, OUI)), "Un Ou dont le côté droit accepte tout accepte tout.");
        assertEquals(A, Regles.simplifier(ou(JAMAIS, A)), "Un côté gauche qui refuse tout disparaît d'un Ou.");
        assertEquals(A, Regles.simplifier(ou(A, JAMAIS)), "Un côté droit qui refuse tout disparaît d'un Ou.");
    }

    @Test
    void deuxConstantes() {
        assertEquals(JAMAIS, Regles.simplifier(et(OUI, JAMAIS)), "Un Et de deux constantes donne une constante.");
        assertEquals(OUI, Regles.simplifier(ou(JAMAIS, OUI)), "Un Ou de deux constantes donne une constante.");
    }

    @Test
    void cotesEgaux() {
        assertEquals(new Regle.FrequenceMin(2600), Regles.simplifier(et(new Regle.FrequenceMin(2600), new Regle.FrequenceMin(2600))), "Un Et de deux règles égales donne cette règle, même si ce sont deux objets.");
        assertEquals(et(A, B), Regles.simplifier(ou(et(A, B), et(new Regle.FrequenceMin(3000), new Regle.ConsommationMax(1500)))), "Un Ou de deux combinaisons égales donne cette combinaison.");
        assertEquals(A, Regles.simplifier(et(non(non(A)), et(OUI, A))), "L'égalité se juge sur les côtés déjà simplifiés.");
    }

    @Test
    void rienDePlus() {
        assertEquals(et(A, new Regle.FrequenceMin(2600)), Regles.simplifier(et(A, new Regle.FrequenceMin(2600))), "Deux seuils différents ne sont pas fusionnés.");
        assertEquals(ou(A, non(A)), Regles.simplifier(ou(A, non(A))), "Une règle et son contraire ne sont pas fusionnés.");
        assertEquals(ou(et(A, B), et(B, A)), Regles.simplifier(ou(et(A, B), et(B, A))), "Deux règles écrites dans un autre ordre ne sont pas égales.");
    }

    @Test
    void ordreDesCotes() {
        assertEquals(et(B, ou(C, A)), Regles.simplifier(et(B, ou(C, A))), "Le nœud reconstruit garde ses côtés dans le même ordre.");
    }

    @Test
    void uneSimplificationEnPermetUneAutre() {
        assertEquals(C, Regles.simplifier(ou(et(A, non(OUI)), C)), "Une constante apparue dans une sous-règle simplifie aussi le nœud du dessus.");
        assertEquals(A, Regles.simplifier(non(et(OUI, non(A)))), "Une négation apparue après simplification se combine avec celle du dessus.");
        assertEquals(OUI, Regles.simplifier(ou(B, non(et(C, ou(JAMAIS, JAMAIS))))), "Une constante remonte aussi haut qu'elle le peut.");
    }

    @Test
    void regleTresProfonde() {
        Regle regle = A;
        for (int i = 0; i < 3000; i++) {
            regle = switch (i % 3) {
                case 0 -> et(OUI, regle);
                case 1 -> non(non(regle));
                default -> ou(regle, JAMAIS);
            };
        }
        assertEquals(A, Regles.simplifier(regle), "Une règle de milliers de niveaux se simplifie en un seul passage, chaque sous-règle une seule fois.");
    }
}
