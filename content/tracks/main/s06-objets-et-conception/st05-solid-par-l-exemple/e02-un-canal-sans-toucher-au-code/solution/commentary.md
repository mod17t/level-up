La liste des canaux n'est plus **dans le code** de la classe : elle est **dans ce qu'on lui passe**. C'est le principe
ouvert-fermé : le canal « borne » s'ajoute en construisant l'objet avec une ligne de plus, sans toucher à
`FeeCalculator`.

- Le constructeur vérifie la table une fois pour toutes : ensuite, `fee` peut lui faire confiance.
- Une liste (`[new NoFee()]`) a des clés entières : le test `is_string` la refuse, car un canal sans nom n'a pas de
  sens.
- L'opérateur `?? throw` (PHP 8) lève l'exception si le canal est absent, en une ligne.
- `standard()` reste le seul endroit qui connaît les canaux d'aujourd'hui : on câble à un endroit, on utilise
  partout.
