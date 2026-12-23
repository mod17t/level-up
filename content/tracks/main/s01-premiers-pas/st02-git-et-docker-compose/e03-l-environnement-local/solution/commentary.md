`"8080:80"` relie le port **8080 de ta machine** au port 80 du conteneur : l'application est donc sur
`http://localhost:8080`.

Depuis le conteneur `app`, `localhost` désigne le conteneur lui-même, où MySQL ne tourne pas. Compose crée un
réseau où chaque service est joignable par son **nom** : l'hôte de la base est `db`.

Face à une erreur, on lit d'abord les journaux (`logs -f app`) : arrêter ou reconstruire sans comprendre ne
corrige rien.
