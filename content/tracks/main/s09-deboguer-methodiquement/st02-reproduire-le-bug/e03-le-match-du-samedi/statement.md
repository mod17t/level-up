## Ticket ARE-811 · Le match du samedi

Les matchs d'Arène se jouent le samedi. La page d'accueil annonce la date du prochain match avec `MatchDay`
(ci-contre). Deux rapports :

1. « Le samedi, le site annonce le match… du jour même, alors que les inscriptions sont closes. »
2. « Vendredi soir vers 1 h du matin (donc samedi), le site annonçait le match du lendemain samedi, qui était en
   fait le jour même. »

Les deux sont « impossibles à reproduire » : le code lit l'heure du serveur. Rends `MatchDay` testable et corrige-la :

- `__construct(Clock $clock)` : la classe reçoit son horloge. Fournis : l'interface `Clock` (`now():
  DateTimeImmutable`) et sa version réelle `SystemClock`, qui donne l'heure en UTC ;
- `next(): string` : la date (`Y-m-d`) du prochain samedi **strictement après** la date d'aujourd'hui, la date
  s'entendant à l'heure de Paris (`Europe/Paris`), quel que soit le fuseau de l'horloge.
