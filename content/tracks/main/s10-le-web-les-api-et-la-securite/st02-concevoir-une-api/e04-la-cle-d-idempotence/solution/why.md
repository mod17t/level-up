Parce que la clé sert à rejouer une opération qui a **abouti**. Une exception ou une 5xx signale un échec
temporaire : garder cette réponse condamnerait le client à la recevoir pendant 24 heures, alors qu'un nouvel essai
pourrait réussir.
