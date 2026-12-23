Trois raisons. D'abord, la forme : le compilateur laisse des octets vides entre certains champs (après `banc`, par exemple), et
la trame n'en a pas. Ensuite, le boutisme : l'instant arrive poids fort en premier, alors que x86-64 lit le poids faible en
premier ; 256 deviendrait 65 536. Enfin, l'adresse : un `uint32_t` doit commencer à un multiple de 4, et le corps commence à
l'indice 3. Lire à une adresse mal alignée est un comportement indéfini : cela semble marcher sur x86-64 et peut arrêter le programme
sur d'autres processeurs. Lire octet par octet donne le même résultat partout.
