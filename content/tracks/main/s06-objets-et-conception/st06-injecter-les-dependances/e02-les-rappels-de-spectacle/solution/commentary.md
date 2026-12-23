L'instant présent vient **uniquement** de l'horloge injectée : `$this->clock->now()`, une seule fois, au début. La
limite se calcule à partir de cet instant avec `modify('+48 hours')`, qui renvoie une **nouvelle** date (les dates
sont immuables, comme `Price`).

La condition se lit comme le ticket : on saute ce qui commence maintenant ou avant (`<= $now`), et ce qui commence
après la limite (`> $limit`). Les bornes sont celles de l'énoncé : « strictement après maintenant », « au plus tard
dans 48 heures pile ».

`\h` dans le format affiche la lettre `h` au lieu de l'heure sur 12 heures. Le service ne sait pas qu'il est testé :
il envoie par l'interface `Mailer`, quelle que soit l'implémentation.
