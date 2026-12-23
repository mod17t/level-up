**Les dépendances aux bords** : la date et l'envoi d'e-mails sont les deux choses que le module ne contrôle pas.
En les recevant par le constructeur, derrière des interfaces qui lui appartiennent, il se teste sans attendre une
vraie date ni envoyer un vrai e-mail, et changer de prestataire ne touche qu'à l'adaptateur.

**Une seule fois, garanti par la base** : « vérifier puis insérer » laisse deux lancements passer la
vérification en même temps. La contrainte unique tranche : une seule insertion réussit.

**L'ordre des opérations** : un e-mail ne s'annule pas. Envoyer avant d'enregistrer, c'est risquer un double
envoi si le programme s'arrête entre les deux. Enregistrer d'abord une intention, puis la marquer comme faite,
permet de reprendre ce qui est resté en route. Une reprise peut, dans le pire cas, renvoyer un e-mail parti juste
avant une panne : on limite ce cas, et on le connaît.

**Les tests** se concentrent sur les règles du module et sur ses cas d'échec ; le vrai prestataire se vérifie à
part, dans un test d'intégration.

**Une note de décision utile** dit ce qui a été choisi, contre quoi, pourquoi, et ce que ça coûte. Dans un an,
c'est le « pourquoi » et la condition pour revenir sur le choix qui auront de la valeur.
