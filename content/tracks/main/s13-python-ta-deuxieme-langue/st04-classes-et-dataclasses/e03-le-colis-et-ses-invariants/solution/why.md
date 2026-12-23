C'est le seul passage obligé : tout `Colis`, créé directement ou copié avec `replace`, y passe. Les règles
vérifiées là sont donc vraies pour chaque colis qui existe, et le reste du programme peut s'y fier sans
revérifier. Une vérification éparpillée dans les fonctions appelantes finit toujours par être oubliée quelque
part.
