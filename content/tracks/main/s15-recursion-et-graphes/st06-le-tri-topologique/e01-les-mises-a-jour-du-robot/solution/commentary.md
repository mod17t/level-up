- Au départ, trois modules sont prêts ; le tas les sort par ordre alphabétique : capteurs, carte, moteurs.
- Navigation devient prête quand moteurs est déployé (sa seconde dépendance), puis planificateur.
- Avec `moteurs` dépendant de `planificateur`, moteurs, navigation et planificateur attendent chacun l'un des
  autres : aucun ne devient prêt, le message les liste.
- Le tas ne change pas la validité de l'ordre, seulement le choix entre plusieurs modules prêts en même temps.
