- L'ancienne version renumérote 1 000 clés à chaque événement : O(n), multiplié par des milliers de caméras.
- Le tampon ne déplace rien : il écrit dans une case et avance un indice, O(1).
- 1 003 modulo 1 000 vaut 3 : l'indice d'écriture a fait un tour complet et en est à la case 3.
- Quand le tampon est plein, la prochaine case à écrire est celle du plus ancien : la lecture part de là et fait le
  tour. Tant qu'il n'est pas plein, les cases 0 à n-1 sont dans l'ordre d'arrivée.
