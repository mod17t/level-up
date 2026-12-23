Une couche reconstruite peut contenir des fichiers différents de l'ancienne, même si son instruction est la même :
un `RUN apt-get update` d'aujourd'hui ne produit pas les mêmes fichiers qu'il y a un mois. Les instructions
suivantes travaillent sur cette nouvelle base ; réutiliser leurs anciennes couches mélangerait deux états. C'est
pourquoi la clé d'une couche inclut celle de sa parente.
