**Trier d'abord** : une fois les alertes triées par heure, chaque zone se lit d'un seul passage. Les heures `HH:MM` se
trient comme des chaînes, mais un **écart** se calcule en minutes : `10:05 - 09:55` n'a de sens qu'après conversion.

**Un incident ouvert par zone** : on garde, pour chaque zone, les alertes de l'incident en cours. Une alerte trop
éloignée de la **précédente** ferme l'incident et en ouvre un autre ; à la fin, les incidents encore ouverts sont
fermés aussi (c'est l'oubli classique).

**Construire puis filtrer** : l'objet `Incident` immuable est construit une fois toutes ses alertes connues, et la
règle du bruit se lit alors sur lui, avec des noms qui reprennent ceux du ticket.

**Le tri final** : comparer des tableaux avec `<=>` (`[$a->start, $a->zone] <=> [$b->start, $b->zone]`) exprime « par
début, puis par zone » en une ligne.
