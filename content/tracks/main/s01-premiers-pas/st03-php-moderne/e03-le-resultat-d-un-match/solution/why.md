Avec un `default`, un nouveau cas ajouté plus tard à l'enum (un forfait, par exemple) recevrait en silence les
points du `default`, sans que personne ne s'en aperçoive. Sans `default`, PHP lève une `UnhandledMatchError` au
premier match concerné : l'oubli se voit tout de suite, au lieu de fausser le classement pendant des semaines.
