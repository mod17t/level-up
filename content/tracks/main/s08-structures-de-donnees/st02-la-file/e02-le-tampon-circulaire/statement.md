## Ticket VIG-711 · Le tampon circulaire

Complète `RingBuffer` (ci-contre). Le constructeur réserve `capacity` cases dans un tableau de taille fixe. Écris :

- `push(mixed $item): void` : ajoute un élément ; si le tampon est plein, le plus ancien est écrasé ;
- `oldest(): mixed` : le plus ancien élément présent (`UnderflowException` si le tampon est vide) ;
- `toArray(): array` : les éléments présents, du plus ancien au plus récent.

Les propriétés `$next` (prochaine case à écrire) et `$size` (nombre d'éléments présents) suffisent. N'agrandis
jamais le tableau `$slots`, et n'utilise ni `array_shift` ni `array_splice`.
