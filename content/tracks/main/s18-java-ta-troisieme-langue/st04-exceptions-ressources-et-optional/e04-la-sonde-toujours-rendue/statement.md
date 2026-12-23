## Ticket SIL-1644 · La sonde toujours rendue

Une campagne mesure une liste de positions sur une plaquette. Pour chaque position, on réserve une sonde
auprès du banc, on mesure, puis on rend la sonde (en la fermant). Les interfaces `Banc` et `Sonde` et le
record `Resultat` sont fournis. Écris `Campagne.mesurer(banc, positions)` :

- les mesures réussies vont dans `Resultat.mesures()`, associées à leur position, **dans l'ordre des
  positions** ;
- deux échecs sont prévus, et ne doivent pas arrêter la campagne : le banc ne peut pas réserver de sonde
  (`ouvrir` lève `IOException`), ou la mesure échoue (`mesurer` lève `IllegalStateException`). Chacun ajoute
  `<position> : <message de l'exception>` à `Resultat.echecs()`, et la campagne continue ;
- toute **autre** exception signale un bogue : elle remonte telle quelle à l'appelant ;
- dans tous les cas, chaque sonde réservée est rendue, une seule fois.
