Du 1er janvier au 1er mars 2026 : 31 + 28 = **59 jours**, soit 5 097 600 secondes. Divisé par 2 592 000 (30
jours) : 1,966… ; `(int)` tronque à **1**. L'assurance comptée est donc de 45 € au lieu de 90 €.

C'est un premier bug du TCO : les mois de 30 jours, et la troncature, font perdre un mois dès qu'une période
contient février ou des mois courts. `DateTimeImmutable::diff` compte les mois du calendrier.
