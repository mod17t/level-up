Une fermeture garde une référence vers ce qu'elle capture, pas une photo. Si l'appelant modifie sa liste après
avoir créé la règle, une règle sans copie changerait de comportement en silence. Copier au moment de la
fabrication fige la règle : elle se comporte demain comme le jour où elle a été créée.
