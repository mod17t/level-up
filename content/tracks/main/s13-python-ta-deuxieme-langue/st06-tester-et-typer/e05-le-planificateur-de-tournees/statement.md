## Ticket VOL-1200 · Le planificateur de tournées

Chaque matin, un opérateur répartit les colis entre les robots avec un tableur. Écris le planificateur dans
`planificateur.py`. Les trois classes de données sont déjà déclarées ; complète-les et écris `planifier`.

### Les données

- `Robot(ident, zones, capacite_kg, batterie)` : `zones` est un `frozenset` de zones desservies, `batterie`
  la charge en %. Une batterie hors de [0, 100] ou une capacité négative ou nulle lèvent `ValueError` à la
  création.
- `Colis(ident, zone, poids_kg, distance_km, urgent=False)` : un poids négatif ou nul, ou une distance
  négative, lèvent `ValueError` à la création.
- `Plan(affectations, a_quai)` : `affectations` associe à **chaque** robot (même sans colis, dans l'ordre où
  les robots sont donnés) la liste des identifiants de ses colis, dans l'ordre d'affectation ; `a_quai`
  associe à chaque colis non affecté sa raison, dans l'ordre de traitement.

### Les règles de `planifier(robots, colis)`

1. Les colis sont traités un par un : les urgents d'abord, puis du plus lourd au plus léger, puis par
   identifiant croissant.
2. Un robot peut prendre un colis s'il dessert sa zone, si sa capacité **restante** est au moins égale au
   poids, et si sa batterie **restante** permet l'aller-retour sans entamer la réserve : il doit rester au
   moins `RESERVE` % après avoir consommé `2 × distance × CONSOMMATION_KM` %. L'égalité pile est acceptée.
3. Chaque colis affecté diminue la capacité et la batterie restantes de son robot.
4. Parmi les robots possibles, le colis va à celui qui a le moins de colis ; à égalité, à celui qui a le plus
   de batterie restante ; puis au plus petit identifiant.
5. Un colis sans robot possible reste à quai, avec la première raison qui s'applique :
   `"zone non desservie"` (aucun robot ne dessert la zone), `"trop lourd"` (aucun robot de la zone n'a assez
   de capacité restante), `"batterie insuffisante"` (sinon).
6. Deux robots avec le même identifiant lèvent `ValueError`.

### Le contrat

`planifier` est utilisée par plusieurs équipes : elle est **annotée** (paramètres et retour), accepte en
entrée n'importe quel itérable (une liste, un tuple, un générateur) et renvoie un `Plan`. Les robots et les
colis reçus ne sont pas modifiés.
