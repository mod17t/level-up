## Ticket SIL-1631 · Regrouper par plaquette

Écris `parPlaquette(ids)` : elle regroupe des identifiants de puces (`W12-0342`, où `W12` est la plaquette)
par plaquette. Le résultat associe à chaque plaquette la liste de ses identifiants, dans l'ordre reçu, et les
plaquettes sont **triées** par ordre alphabétique.

`parPlaquette(List.of("W12-2", "W07-1", "W12-1"))` renvoie `{W07=[W07-1], W12=[W12-2, W12-1]}`.

Les imports de `java.util` sont faits. Remets les lignes dans l'ordre, en écartant les intrus.
