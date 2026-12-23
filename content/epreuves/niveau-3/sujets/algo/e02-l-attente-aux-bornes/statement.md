## L'attente aux bornes

Le dépôt de FlottO compte `$stations` bornes de recharge identiques. Les véhicules arrivent au fil de la journée ;
chacun indique son heure d'arrivée et la durée de sa recharge. Un véhicule qui arrive prend une borne libre ; s'il
n'y en a pas, il attend la **première** borne qui se libère. Les véhicules sont servis dans l'ordre d'arrivée ; deux
véhicules arrivés à la même minute sont servis dans l'ordre de la liste. Une borne libérée à la minute `t` peut
servir un véhicule arrivé à cette même minute.

- `Charging::totalWait(array $vehicles, int $stations): int` reçoit les véhicules `[arrivée, durée]` (en minutes,
  arrivée positive ou nulle, durée d'au moins 1), dans n'importe quel ordre, et le nombre de bornes (au moins 1).
- Elle renvoie le **temps d'attente total**, en minutes, de tous les véhicules.
- Jusqu'à 100 000 véhicules et 100 000 bornes.

```php
Charging::totalWait([[0, 30], [5, 10], [10, 20]], 2);  // 5 : le troisième attend la borne libérée à la minute 15
Charging::totalWait([[0, 30], [0, 10]], 1);            // 30
```
