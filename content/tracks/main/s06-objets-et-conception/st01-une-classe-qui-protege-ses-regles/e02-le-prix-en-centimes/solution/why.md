Parce qu'un prix est un objet-valeur, partagé par plusieurs calculs. Si withDiscount modifiait le prix lui-même,
appliquer une remise à un billet changerait aussi le prix de base utilisé pour tous les autres billets du même
spectacle. En renvoyant un nouvel objet, chaque calcul part d'une valeur qui ne bouge jamais, et le code se lit sans
avoir à suivre qui a modifié quoi.
