## Le projet

Tu as maintenant un skill de révision, des garde-fous, un relecteur, peut-être un serveur MCP. Copiés à la main
d'un projet à l'autre, ils divergent. Un **plugin** les regroupe, avec une version, et s'installe en une commande.

## Étapes

1. Crée un dépôt `ma-boite-a-outils` avec `.claude-plugin/plugin.json` (nom, version, description).
2. Range tes éléments : `skills/`, `agents/`, `hooks/hooks.json`, `.mcp.json` à la racine du plugin.
3. Crée une **marketplace** : un dépôt avec `.claude-plugin/marketplace.json` qui liste ton plugin.
4. Sur une session vierge : `/plugin marketplace add <ton dépôt>`, puis installe le plugin et vérifie que tout
   fonctionne.
5. Publie une version 1.1.0 avec une amélioration, et mets à jour.

## Défi : trouve ce que l'IA a raté

Installe ton plugin sur une autre machine (ou dans un conteneur). Un chemin absolu, un outil absent (`jq`), une
hypothèse sur ton système ? Tout ce qui casse ailleurs n'était pas portable.
