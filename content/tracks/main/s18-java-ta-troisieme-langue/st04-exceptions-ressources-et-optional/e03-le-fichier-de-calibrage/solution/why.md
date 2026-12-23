Un `try` large attraperait aussi des erreurs qui n'ont rien à voir avec la conversion, et les déguiserait en
erreur de calibrage. Limité à la seule ligne qui peut lever `NumberFormatException`, il traduit exactement ce
cas-là, avec le bon numéro de ligne. Toute autre erreur reste visible telle quelle.
