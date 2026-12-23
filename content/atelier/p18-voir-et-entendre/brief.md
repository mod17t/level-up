## Le projet

Les modèles ne lisent pas que du texte. Tu construis trois petits outils **locaux** : la transcription de tes
notes vocales, la description d'une capture d'écran, et la **détection d'objets** sur une vidéo (des véhicules sur
une route), le métier de Vigie en miniature.

## Étapes

1. **Entendre** : un modèle de reconnaissance vocale local transcrit une note vocale. Mesure la durée et compte
   les erreurs.
2. **Voir** : un modèle de vision local décrit une capture d'écran. Pose-lui une question précise sur l'image.
3. **Détecter** : un modèle de détection au format **ONNX**, lancé avec ONNX Runtime, encadre les véhicules image
   par image. Choisis le seuil de confiance et observe les faux positifs.
4. Compare la détection spécialisée et la description par un modèle de vision généraliste : laquelle compterait
   correctement les véhicules d'une heure de vidéo ?

## Garde en tête

Une image ou une voix peut identifier une personne : données personnelles (RGPD). Utilise tes propres fichiers
ou des fichiers libres de droits.

## Défi : trouve ce que l'IA a raté

Demande au modèle de vision combien de véhicules il voit sur une image chargée. Compte toi-même. L'écart
t'apprend quand faire confiance à un généraliste.
