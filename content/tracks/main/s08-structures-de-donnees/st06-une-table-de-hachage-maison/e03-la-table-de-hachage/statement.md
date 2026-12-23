## Ticket VIG-751 · La table de hachage

Pour comprendre ce que coûtent les index de Vigie, écris ta propre table de hachage à chaînage, la classe `HashMap`,
**sans** utiliser de tableau PHP indexé par les clés (le but est de faire ce travail toi-même) :

- `static hash(string $key): int` : FNV-1a sur 32 bits, comme dans le cours. Par exemple, `hash('')` vaut
  2 166 136 261, `hash('a')` vaut 3 826 002 220 et `hash('cam-1')` vaut 1 672 551 046 ;
- `set(string $key, mixed $value): void`, `get(string $key): mixed` (`null` si absente), `has(string $key): bool`,
  `delete(string $key): bool` (vrai si la clé existait), `count(): int` ;
- `capacity(): int` : 8 au départ. Quand un ajout fait dépasser au nombre de clés **0,75 × capacité**, la capacité
  double et chaque clé est rangée de nouveau ;
- `bucketSizes(): array` : la liste des longueurs des cases, de la case 0 à la dernière.

Une clé est rangée dans la case `hash(clé) % capacity()`. Les valeurs peuvent être `null` (d'où `has`).
