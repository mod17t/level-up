---
title: Les principes SOLID
level: 2
kind: conceptual
minutes: 6
summary: Cinq repères pour des classes faciles à modifier, chacun illustré par le symptôme qui le révèle.
seeAlso: [conception.interfaces, conception.injection]
---
## Cinq repères, cinq symptômes

| Principe | Ce qu'il dit | Le symptôme qui le révèle |
|---|---|---|
| **S** : responsabilité unique | une classe a une seule raison de changer | une classe calcule, met en forme **et** envoie |
| **O** : ouvert-fermé | on ajoute un cas sans modifier le code existant | chaque nouveau cas modifie le même `switch` |
| **L** : substitution de Liskov | une sous-classe s'utilise partout où sa mère est attendue | une sous-classe lève une exception sur une méthode héritée |
| **I** : ségrégation des interfaces | des interfaces petites et ciblées | une classe implémente des méthodes vides pour satisfaire une interface trop large |
| **D** : inversion des dépendances | le code métier dépend d'abstractions, pas de détails | une classe métier fait `new SmtpMailer()` ou lit l'heure système |

## Des repères, pas des lois

Ces principes aident à **repérer** un problème de conception. Appliqués mécaniquement, ils multiplient les petites
classes sans bénéfice. La question à se poser reste : quel changement probable ce code rend-il difficile ?
