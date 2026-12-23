Le reste d'une division par `$terrains` va de 0 à `$terrains - 1` : il compte à partir de 0, alors que matchs et
terrains comptent à partir de 1. Prendre le reste du numéro lui-même envoie le match numéro `$terrains` sur un
terrain 0 qui n'existe pas. Décaler d'abord le numéro du match vers une numérotation à partir de 0, puis
revenir à la numérotation à partir de 1 après le reste, aligne les deux façons de compter.
