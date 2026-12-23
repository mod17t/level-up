Les colis ne sont pas triés par poids : un colis trop lourd peut être suivi d'un colis léger qui, lui, tient
encore. `break` abandonnerait toute la suite de la liste et ferait manquer des chargements valides. `continue`
saute seulement le colis qui ne tient pas et essaie les suivants.
