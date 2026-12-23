package silice;

import java.io.IOException;

/** Le banc de test, qui prête ses sondes. */
public interface Banc {
    /** Réserve une sonde pour cette position ; lève IOException si aucune n'est disponible. */
    Sonde ouvrir(String position) throws IOException;
}
