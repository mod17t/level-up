package silice;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ToleranceTest {
    @Test
    @DisplayName("Une mesure égale à la cible est dans la tolérance")
    void mesureExacte() {
        assertTrue(Tolerance.dansTolerance(1000, 1000, 5));
    }

    // Ajoute tes tests ici : une règle par test, et les frontières.
}
