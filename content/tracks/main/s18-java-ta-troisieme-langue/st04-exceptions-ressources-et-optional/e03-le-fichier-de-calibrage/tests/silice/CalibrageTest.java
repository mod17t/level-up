package silice;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CalibrageTest {
    @Test
    @DisplayName("Un fichier de calibrage correct")
    void correct() throws CalibrageInvalideException {
        Calibrage c = Calibrage.lire(List.of("# seuils de la plaquette W12", "frequence_min = 2600", "consommation_max=5000"));
        assertEquals(Optional.of(2600), c.valeur("frequence_min"));
        assertEquals(5000, c.valeurOu("consommation_max", 0));
    }

    @Test
    @DisplayName("Une clé absente donne une valeur vide")
    void absente() throws CalibrageInvalideException {
        Calibrage c = Calibrage.lire(List.of("frequence_min = 2600"));
        assertEquals(Optional.empty(), c.valeur("marge"));
        assertEquals(40, c.valeurOu("marge", 40));
    }

    @Test
    @DisplayName("Un signe = manquant est signalé avec son numéro de ligne")
    void egalManquant() {
        var e = assertThrows(CalibrageInvalideException.class, () -> Calibrage.lire(List.of("# réglages", "frequence_min 2600")));
        assertEquals("ligne 2 : signe = manquant", e.getMessage());
        assertEquals(2, e.ligne());
    }
}
