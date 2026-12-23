## Ticket FLO-612 · Le carnet du compteur

Écris la classe **immuable** `OdometerLog` (une classe `readonly`), le carnet des relevés de compteur d'un véhicule :

- `static start(string $plate): self` : un carnet vide pour cette plaque (plaque vide ou faite d'espaces :
  `InvalidArgumentException`) ;
- `record(int $km): self` : un **nouveau** carnet avec ce relevé en plus. Le carnet d'origine ne change pas. Un
  kilométrage négatif lève une `InvalidArgumentException` ; un relevé inférieur au précédent (le compteur qui
  recule) lève une `DomainException`. Un relevé égal au précédent est accepté ;
- `plate(): string`, `count(): int` (nombre de relevés), `last(): ?int` (le dernier relevé, `null` si aucun) ;
- `distance(): int` : la distance parcourue entre le premier et le dernier relevé (0 s'il y en a moins de deux).

Un carnet ne se crée qu'avec `start` : le constructeur n'est pas public.
