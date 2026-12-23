Une nouvelle tentative n'a de sens que pour une erreur **passagère** : connexion coupée, délai dépassé, service
momentanément indisponible. Une erreur de programmation ou une donnée invalide (`ValueError`, `KeyError`,
`TypeError`) se reproduira à l'identique : la réessayer retarde le signalement, multiplie les journaux, et peut
répéter un effet de bord (un ordre envoyé deux fois). On liste donc explicitement les exceptions passagères,
et l'on s'assure que l'opération réessayée est idempotente.
