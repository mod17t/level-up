## Ticket SIL-1822 · Le registre d'état

Le P8 résume son état dans un registre de 32 bits, partagé en **champs** :

| Bits | Largeur | Champ | Lecture |
|---|---|---|---|
| 0 à 7 | 8 | température, en degrés | signée |
| 8 à 11 | 4 | mode | non signée |
| 12 | 1 | alarme | non signée |
| 13 à 31 | 19 | nombre de redémarrages | non signée |

L'outil actuel affiche 255 quand il fait −1 degré. Écris dans `registre.c` les quatre fonctions annoncées par `registre.h`
(qui inclut `<stdint.h>` et porte une garde d'inclusion) :

```c
uint32_t masque(unsigned largeur);
uint32_t lire_champ(uint32_t registre, unsigned debut, unsigned largeur);
int32_t lire_champ_signe(uint32_t registre, unsigned debut, unsigned largeur);
uint32_t ecrire_champ(uint32_t registre, unsigned debut, unsigned largeur, uint32_t valeur);
```

- `masque(largeur)` rend un nombre dont les `largeur` bits du bas sont à 1 et les autres à 0 : `masque(4)` vaut `0xF`.
- `lire_champ` rend le champ de `largeur` bits qui commence au bit `debut`, lu en non signé. Dans `0x00005A2C`, le mode
  (`debut` 8, `largeur` 4) est le chiffre `A`, donc 10.
- `lire_champ_signe` rend le même champ, lu en complément à deux **sur `largeur` bits** : 8 bits à 1 donnent −1, et le
  champ de 4 bits `1101` donne −3.
- `ecrire_champ` rend le registre où ce champ contient `valeur` et où **tous les autres bits sont inchangés**. Si `valeur`
  est trop grande pour le champ, seuls ses `largeur` bits du bas sont gardés.

Le registre reçu est une copie : `ecrire_champ` rend le nouveau, elle ne modifie pas celui de l'appelant.

Ces fonctions serviront à d'autres registres que celui du tableau. `largeur` va de 1 à 32, `debut` de 0 à 31, et le champ
tient toujours dans le registre (`debut + largeur` vaut au plus 32). UBSan veille : aucun décalage ne doit être indéfini.
