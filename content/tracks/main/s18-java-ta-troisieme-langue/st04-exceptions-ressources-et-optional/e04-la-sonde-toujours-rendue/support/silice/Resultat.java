package silice;

import java.util.List;
import java.util.Map;

/** Le résultat d'une campagne : les mesures réussies et les échecs. */
public record Resultat(Map<String, Integer> mesures, List<String> echecs) {
}
