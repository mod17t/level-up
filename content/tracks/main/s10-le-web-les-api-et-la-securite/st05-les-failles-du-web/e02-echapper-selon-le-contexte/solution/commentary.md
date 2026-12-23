- Depuis PHP 8.1, `htmlspecialchars` échappe par défaut les deux sortes de guillemets (`ENT_QUOTES`). Avec
  `ENT_NOQUOTES`, une valeur placée dans un attribut pourrait refermer l'attribut.
- `json_encode` échappe les guillemets, les barres obliques (`<\/b>`) et les lettres non ASCII. Avec
  `JSON_UNESCAPED_SLASHES`, `</script>` resterait tel quel et fermerait la balise script de la page :
  `JSON_HEX_TAG` transforme les chevrons en `\u003C` et `\u003E`.
- `rawurlencode` encode l'espace en `%20`, `&` et `/` : le morceau ne peut pas changer la structure de l'URL.
- `strip_tags` supprime tout ce qui ressemble à une balise, y compris `<3 amis` : le texte est mutilé, et ce n'est
  pas un échappement.
- Un lien `javascript:` reste dangereux après `htmlspecialchars` : il n'y a rien à échapper. Pour une URL entière,
  on vérifie le schéma.
