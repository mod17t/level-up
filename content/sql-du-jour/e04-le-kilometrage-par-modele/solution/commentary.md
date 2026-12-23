**`WHERE` puis `HAVING`** : `WHERE` filtre les **lignes** avant le regroupement (les véhicules vendus ne comptent
pas) ; `HAVING` filtre les **groupes** après (les modèles avec moins de deux véhicules).

**L'ordre compte** : un modèle avec deux véhicules actifs et trois vendus passe le `HAVING` ; un modèle avec un
seul actif et deux vendus ne le passe pas. Filtrer le statut dans le `HAVING` serait faux.

**`ROUND(AVG(…))`** : `AVG` renvoie un décimal ; l'arrondir rend le rapport lisible.
