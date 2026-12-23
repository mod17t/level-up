## Le projet

Ajoute trois fonctionnalités à ton jeu du projet 1 : la **sauvegarde** d'une partie, un **tableau des scores**
et des **niveaux** de difficulté. Chacune touche plusieurs fichiers : c'est là que le plan mode devient utile.

## Étapes

1. Passe en **plan mode** (Maj+Tab jusqu'à « plan »). Claude peut lire, chercher, réfléchir, mais ne modifie
   rien.
2. Demande d'abord une exploration : « Lis le code et explique-moi comment l'état de la partie est stocké. »
3. Demande ensuite un plan pour la sauvegarde. **Relis-le** : les fichiers touchés, le format de sauvegarde, ce
   qui se passe si le fichier est corrompu. Corrige le plan avant de l'accepter.
4. Laisse Claude coder, teste, puis commite. Recommence pour les scores et les niveaux.
5. Expérience : demande la même fonctionnalité avec un prompt vague (« ajoute des niveaux »), puis avec un prompt
   précis (contexte, contrainte, exemple). Compare.

## Un bon prompt

- **Contexte** : ce qui existe déjà, pourquoi tu veux le changement.
- **Contraintes** : ce qu'il ne faut pas toucher, le format attendu, les cas limites.
- **Exemple** : une entrée et la sortie attendue.

## Défi : trouve ce que l'IA a raté

Corromps ton fichier de sauvegarde à la main (supprime la moitié du contenu). Le jeu plante-t-il ? Un plan qui
n'a pas prévu ce cas est un plan incomplet.
