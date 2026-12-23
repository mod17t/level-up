## Ticket VIG-45

Chaque nuit, les segments vidéo de la journée sont archivés **dans l'ordre** sur `$disks` disques : un disque
reçoit des segments consécutifs, tant que leur taille totale ne dépasse pas sa capacité, puis on passe au disque
suivant. Écris `Archives::minCapacity(array $sizes, int $disks): int`.

### Critères d'acceptation

- `$sizes` : les tailles des segments en mégaoctets, entiers strictement positifs, dans l'ordre d'enregistrement.
- Renvoie la **plus petite capacité** (en Mo, entière) qui permet d'archiver tous les segments sur au plus
  `$disks` disques, sans changer leur ordre ni couper un segment.
- Aucun segment : `0`.
- `$disks < 1` : `InvalidArgumentException`.
- Jusqu'à 100 000 segments de 1 Go au plus chacun, calculés en moins de quelques secondes.

### Exemple

```php
Archives::minCapacity([300, 200, 400, 100, 500], 2);  // 900 : [300, 200, 400] et [100, 500]
Archives::minCapacity([300, 200, 400, 100, 500], 5);  // 500 : un segment par disque
Archives::minCapacity([300, 200, 400, 100, 500], 1);  // 1500 : tout sur un disque
```
