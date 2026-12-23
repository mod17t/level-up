package silice;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ReglesLimitesTest {
    private static final Puce PILE = new Puce("W2-1", 3000, 1500);
    private static final Regle OUI = new Regle.Constante(true);
    private static final Regle JAMAIS = new Regle.Constante(false);

    @Test
    void constantes() {
        assertTrue(Regles.accepte(OUI, PILE), "La constante vraie accepte toutes les puces.");
        assertFalse(Regles.accepte(JAMAIS, PILE), "La constante fausse refuse toutes les puces.");
    }

    @Test
    void bornesDeFrequence() {
        assertTrue(Regles.accepte(new Regle.FrequenceMin(3000), PILE), "La fréquence minimale est comprise.");
        assertFalse(Regles.accepte(new Regle.FrequenceMin(3001), PILE), "Sous la fréquence minimale, la puce est refusée.");
    }

    @Test
    void bornesDeConsommation() {
        assertTrue(Regles.accepte(new Regle.ConsommationMax(1500), PILE), "La consommation maximale est comprise.");
        assertFalse(Regles.accepte(new Regle.ConsommationMax(1499), PILE), "Au-delà de la consommation maximale, la puce est refusée.");
    }

    @Test
    void categorieDeLaPuce() {
        Puce gourmande = new Puce("W2-2", 3600, 6000);
        assertTrue(Regles.accepte(new Regle.DansCategorie(Categorie.REBUT), gourmande), "La catégorie est celle que donne la puce, consommation comprise.");
        assertFalse(Regles.accepte(new Regle.DansCategorie(Categorie.PREMIUM), gourmande), "Une puce au rebut n'est dans aucune autre catégorie.");
    }

    @Test
    void tableDuEt() {
        assertTrue(Regles.accepte(new Regle.Et(OUI, OUI), PILE), "Et accepte quand les deux côtés acceptent.");
        assertFalse(Regles.accepte(new Regle.Et(OUI, JAMAIS), PILE), "Et refuse quand le côté droit refuse.");
        assertFalse(Regles.accepte(new Regle.Et(JAMAIS, OUI), PILE), "Et refuse quand le côté gauche refuse.");
    }

    @Test
    void tableDuOu() {
        assertTrue(Regles.accepte(new Regle.Ou(OUI, JAMAIS), PILE), "Ou accepte quand le côté gauche accepte.");
        assertTrue(Regles.accepte(new Regle.Ou(JAMAIS, OUI), PILE), "Ou accepte quand le côté droit accepte.");
        assertTrue(Regles.accepte(new Regle.Ou(OUI, OUI), PILE), "Ou accepte aussi quand les deux côtés acceptent.");
        assertFalse(Regles.accepte(new Regle.Ou(JAMAIS, JAMAIS), PILE), "Ou refuse quand les deux côtés refusent.");
    }

    @Test
    void negationImbriquee() {
        Regle vendable = new Regle.Non(new Regle.Ou(new Regle.DansCategorie(Categorie.REBUT), new Regle.Non(new Regle.FrequenceMin(3000))));
        assertTrue(Regles.accepte(vendable, PILE), "Une négation porte sur toute la règle qu'elle contient.");
        assertFalse(Regles.accepte(vendable, new Puce("W2-3", 2999, 1500)), "Les négations imbriquées se composent de l'intérieur vers l'extérieur.");
    }

    @Test
    void texteDesFeuilles() {
        assertEquals("toujours", Regles.texte(OUI), "La constante vraie a son propre mot.");
        assertEquals("jamais", Regles.texte(JAMAIS), "La constante fausse a son propre mot.");
        assertEquals("fréquence ≥ 2600", Regles.texte(new Regle.FrequenceMin(2600)), "Une fréquence minimale s'écrit comme dans l'énoncé.");
        assertEquals("consommation ≤ 900", Regles.texte(new Regle.ConsommationMax(900)), "Une consommation maximale s'écrit comme dans l'énoncé.");
        assertEquals("catégorie REBUT", Regles.texte(new Regle.DansCategorie(Categorie.REBUT)), "Une catégorie s'écrit avec son nom.");
    }

    @Test
    void texteImbrique() {
        Regle regle = new Regle.Non(new Regle.Ou(new Regle.Et(OUI, new Regle.FrequenceMin(3000)), new Regle.Non(JAMAIS)));
        assertEquals("non (((toujours et fréquence ≥ 3000) ou non (jamais)))", Regles.texte(regle), "Chaque nœud garde ses propres parenthèses, même imbriqué.");
    }

    @Test
    void texteGardeLOrdre() {
        Regle regle = new Regle.Ou(new Regle.ConsommationMax(800), new Regle.DansCategorie(Categorie.ECO));
        assertEquals("(consommation ≤ 800 ou catégorie ECO)", Regles.texte(regle), "Le côté gauche s'écrit avant le côté droit.");
    }

    @Test
    void regleTresLongue() {
        Regle regle = JAMAIS;
        for (int i = 0; i < 2000; i++) {
            regle = i % 2 == 0 ? new Regle.Ou(regle, new Regle.FrequenceMin(4000 + i)) : new Regle.Et(regle, new Regle.ConsommationMax(2000 + i));
        }
        assertFalse(Regles.accepte(regle, PILE), "Une règle de milliers de conditions s'évalue comme une petite.");
        assertTrue(Regles.accepte(new Regle.Non(regle), PILE), "La négation d'une très longue règle inverse sa réponse.");
        assertTrue(Regles.texte(regle).endsWith(")"), "Le texte d'une très longue règle se construit aussi.");
    }
}
