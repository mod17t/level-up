package silice;

import java.util.List;

/** Le résultat d'un appariement : les paires formées, et les puces restées seules. */
public record Appariement(List<Paire> paires, List<Puce> seules) {
}
