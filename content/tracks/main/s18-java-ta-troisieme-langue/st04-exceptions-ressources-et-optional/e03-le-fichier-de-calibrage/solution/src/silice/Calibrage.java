package silice;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Les réglages du banc, lus dans un fichier de calibrage. */
public final class Calibrage {
    private final Map<String, Integer> reglages;

    private Calibrage(Map<String, Integer> reglages) {
        this.reglages = Map.copyOf(reglages);
    }

    public static Calibrage lire(List<String> lignes) throws CalibrageInvalideException {
        Map<String, Integer> reglages = new HashMap<>();
        int numero = 0;
        for (String ligne : lignes) {
            numero++;
            String texte = ligne.trim();
            if (texte.isEmpty() || texte.startsWith("#")) {
                continue;
            }
            int egal = texte.indexOf('=');
            if (egal < 0) {
                throw new CalibrageInvalideException(numero, "signe = manquant");
            }
            String cle = texte.substring(0, egal).trim();
            String valeur = texte.substring(egal + 1).trim();
            if (cle.isEmpty()) {
                throw new CalibrageInvalideException(numero, "clé vide");
            }
            if (reglages.containsKey(cle)) {
                throw new CalibrageInvalideException(numero, "clé en double : " + cle);
            }
            try {
                reglages.put(cle, Integer.parseInt(valeur));
            } catch (NumberFormatException e) {
                throw new CalibrageInvalideException(numero, "valeur non entière pour " + cle);
            }
        }
        return new Calibrage(reglages);
    }

    public Optional<Integer> valeur(String cle) {
        return Optional.ofNullable(reglages.get(cle));
    }

    public int valeurOu(String cle, int defaut) {
        return valeur(cle).orElse(defaut);
    }
}
