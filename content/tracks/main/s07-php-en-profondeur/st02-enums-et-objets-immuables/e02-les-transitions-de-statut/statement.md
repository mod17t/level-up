## Ticket FLO-611 · Les transitions de statut

L'enum `VehicleStatus` (ci-contre) a ses trois cas et leurs libellés. Complète ses deux méthodes.

**`canTransitionTo(self $next): bool`** : vrai si un véhicule peut passer de ce statut au statut `$next`.

| De \ vers | `Active` | `InRepair` | `Retired` |
|---|---|---|---|
| `Active` | non | oui | oui |
| `InRepair` | oui | non | oui |
| `Retired` | non | non | non |

Un véhicule retiré ne revient jamais, et « passer » au même statut n'est pas une transition.

**`static fromLegacy(string $code): self`** : l'ancien logiciel exporte des codes d'une lettre. `A` donne `Active`,
`R` donne `InRepair`, `X` donne `Retired`. Les codes arrivent parfois en minuscules ou entourés d'espaces : ` r `
vaut `R`. Tout autre code lève une `InvalidArgumentException`.
