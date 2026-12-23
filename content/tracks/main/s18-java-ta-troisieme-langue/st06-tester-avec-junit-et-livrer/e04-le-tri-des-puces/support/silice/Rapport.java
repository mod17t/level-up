package silice;

import java.util.List;
import java.util.Map;

/**
 * Le tri d'une plaquette : les identifiants de chaque catégorie, les numéros des lignes invalides, les trois
 * meilleures puces PREMIUM et le rendement (pourcentage de puces qui ne sont pas au rebut).
 */
public record Rapport(Map<Categorie, List<String>> parCategorie, List<Integer> lignesInvalides, List<String> podium, double rendement) {
}
