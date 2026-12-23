- Un hachage bcrypt fait 60 caractères : `$2y$`, le coût sur deux chiffres, `$`, puis le sel et l'empreinte.
- Deux appels tirent deux sels : les chaînes diffèrent, et chacune vérifie le bon mot de passe. La casse compte.
- bcrypt ne lit que 72 octets : tout ce qui suit est ignoré, `…X` et `…Y` passent. Une phrase de passe très longue
  ne gagne rien au-delà.
- `password_needs_rehash` compare l'algorithme et le coût du hachage à ceux demandés.
- Les deux MD5 commencent par `0e` suivi de chiffres : `==` les lit comme 0 × 10^… et les déclare égaux.
  `hash_equals` compare les chaînes.
