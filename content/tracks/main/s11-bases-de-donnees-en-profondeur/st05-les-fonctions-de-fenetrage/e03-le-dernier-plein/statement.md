## Ticket FLO-1052 · Le dernier plein

Pour chaque véhicule qui a au moins un plein, affiche son **dernier** plein : `plate`, `filled_at`, `liters`,
`cost`.

Le dernier plein est celui dont `filled_at` est le plus récent. Si deux pleins ont la même date et heure (une
double saisie corrigée), c'est celui de plus grand `id`. Les véhicules sans plein n'apparaissent pas. Trie par
`plate`.
