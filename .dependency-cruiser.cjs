// Règles d'architecture (phase 2, section 7) : modules découplés, domaine indépendant.
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'pas-de-cycle',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'domaine-pur',
      comment: 'Le domaine du challenge ne dépend ni de la base, ni du framework, ni des autres modules.',
      severity: 'error',
      from: { path: 'src/lib/server/modules/learning/challenge\\.ts$' },
      to: { pathNot: 'src/lib/server/modules/learning/challenge\\.ts$' },
    },
    {
      name: 'identite-isolee',
      comment: "Le module d'identité ne connaît pas l'apprentissage ni la correction.",
      severity: 'error',
      from: { path: 'src/lib/server/modules/identity/' },
      to: { path: 'src/lib/server/modules/(learning|grading|catalog|sql-engine)/' },
    },
    {
      name: 'routes-par-le-contexte',
      comment: 'Les routes passent par le contexte et le catalogue, jamais directement par la base.',
      severity: 'error',
      from: { path: 'src/routes/' },
      to: { path: 'src/lib/server/db/' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    exclude: { path: '(\\.test\\.ts$|generated/)' },
  },
};
