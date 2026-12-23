package silice;

import java.util.List;
import java.util.Locale;

public final class Journal {
    private Journal() {
    }

    /** Résumé d'un passage du banc (voir l'énoncé pour le format exact). */
    public static String resumer(List<String> lignes) {
        int total = 0;
        int bonnes = 0;
        int rejetees = 0;
        int invalides = 0;
        long sommeFrequences = 0;
        for (String ligne : lignes) {
            if (ligne.isBlank()) {
                continue;
            }
            total++;
            String[] champs = ligne.split(";", -1);
            Integer frequence = champs.length == 3 ? frequence(champs[2].trim()) : null;
            String id = champs[0].trim();
            String verdict = champs.length == 3 ? champs[1].trim() : "";
            if (frequence == null || id.isEmpty() || !(verdict.equals("OK") || verdict.equals("KO"))) {
                invalides++;
            } else if (verdict.equals("OK")) {
                bonnes++;
                sommeFrequences += frequence;
            } else {
                rejetees++;
            }
        }
        String moyenne = bonnes == 0
            ? "aucune"
            : String.format(Locale.ROOT, "%.1f MHz", (double) sommeFrequences / bonnes);
        return "lignes : " + total + ", bonnes : " + bonnes + ", rejetées : " + rejetees
            + ", invalides : " + invalides + ", fréquence moyenne des bonnes : " + moyenne;
    }

    /** La fréquence si le champ est un entier strictement positif, sinon null. */
    private static Integer frequence(String champ) {
        try {
            int valeur = Integer.parseInt(champ);
            return valeur > 0 ? valeur : null;
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
