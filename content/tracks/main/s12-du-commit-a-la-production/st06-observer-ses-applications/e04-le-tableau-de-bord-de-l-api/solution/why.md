Mardi, une seule route était lente, sans erreur 5xx : une alerte sur le taux d'erreur n'aurait rien vu, et celle
sur la moyenne globale non plus. Il fallait une règle sur le p95 **par route** (par exemple au-dessus de 1 s sur
5 minutes, avec un minimum de requêtes), qui aurait sonné en quelques minutes. Une alerte ne voit que le symptôme
qu'on lui a décrit.
