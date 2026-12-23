package silice;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import silice.Regle.Constante;
import silice.Regle.ConsommationMax;
import silice.Regle.Et;
import silice.Regle.FrequenceMin;
import static org.junit.jupiter.api.Assertions.*;

class RegistreTest {
    @Test
    @DisplayName("Publier crée une version, l'ancienne reste lisible")
    void publier() {
        var registre = new Registre();
        assertEquals(0, registre.version());
        assertEquals(1, registre.publier("mobile", new FrequenceMin(3000)));
        assertEquals(2, registre.publier("mobile", new FrequenceMin(3100)));
        assertEquals(Optional.of(new FrequenceMin(3000)), registre.regle("mobile", 1));
        assertEquals(Optional.of(new FrequenceMin(3100)), registre.regle("mobile", 2));
        assertEquals(Optional.empty(), registre.regle("mobile", 0));
    }

    @Test
    @DisplayName("La règle est simplifiée à la publication")
    void simplification() {
        var registre = new Registre();
        int v = registre.publier("serveur", new Et(new Constante(true), new ConsommationMax(1500)));
        assertEquals(Optional.of(new ConsommationMax(1500)), registre.regle("serveur", v));
    }

    @Test
    @DisplayName("Retirer une recette ne touche pas aux versions passées")
    void retirer() {
        var registre = new Registre();
        registre.publier("mobile", new FrequenceMin(3000));
        registre.publier("eco", new ConsommationMax(900));
        assertEquals(3, registre.retirer("mobile"));
        assertEquals(List.of("eco"), registre.noms(3));
        assertEquals(List.of("eco", "mobile"), registre.noms(2));
        var e = assertThrows(NoSuchElementException.class, () -> registre.retirer("mobile"));
        assertEquals("recette inconnue : mobile", e.getMessage());
    }

    @Test
    @DisplayName("Les différences entre deux versions, par nom")
    void differences() {
        var registre = new Registre();
        registre.publier("mobile", new FrequenceMin(3000));
        registre.publier("eco", new ConsommationMax(900));
        registre.publier("serveur", new FrequenceMin(3400));
        registre.publier("mobile", new FrequenceMin(3100));
        registre.retirer("eco");
        assertEquals(List.of(
            new Changement.Retrait("eco", new ConsommationMax(900)),
            new Changement.Modification("mobile", new FrequenceMin(3000), new FrequenceMin(3100)),
            new Changement.Ajout("serveur", new FrequenceMin(3400))), registre.differences(2, 5));
    }

    @Test
    @DisplayName("Rejuger une puce avec la règle d'alors")
    void accepte() {
        var registre = new Registre();
        registre.publier("mobile", new FrequenceMin(3000));
        registre.publier("mobile", new FrequenceMin(3100));
        var puce = new Puce("W12-7", 3050, 1200);
        assertTrue(registre.accepte("mobile", 1, puce));
        assertFalse(registre.accepte("mobile", 2, puce));
    }
}
