package silice;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RechercheTest {
    @Test
    @DisplayName("Une puce présente une seule fois est trouvée à son indice")
    void presenteUneFois() {
        List<Puce> puces = List.of(new Puce("W12-1", 3000, 900), new Puce("W12-2", 2800, 1200), new Puce("W12-3", 3300, 1100));
        assertEquals(2, Recherche.position(puces, "W12-3"));
    }

    // Ajoute tes tests ici : une promesse du contrat par test, et rien que le contrat ne promet pas.
}
