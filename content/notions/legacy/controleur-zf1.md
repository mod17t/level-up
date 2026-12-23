---
title: Lire un contrôleur Zend Framework 1
level: 2
kind: procedural
minutes: 5
summary: Retrouver l'adresse, les entrées, les données et la vue d'une action ZF1, le modèle de nombreuses applications PHP anciennes.
seeAlso: [legacy.lire-du-code, securite.injection-sql]
---
## L'adresse fait le code

Zend Framework 1 (2006-2016) relie l'adresse au code par **convention** :

```text
/fleet/tco/show/id/42   →   module fleet, Fleet_TcoController::showAction(), paramètre id = 42
```

## Les quatre choses à repérer dans une action

| Quoi | Où | Exemple |
|---|---|---|
| Les entrées | `$this->_getParam('id')`, `$this->getRequest()->getPost()` | une saisie de l'utilisateur |
| Les données | `Zend_Db_Table` : `find`, `fetchRow`, `fetchAll` | une ligne dont les colonnes sont des propriétés |
| La sortie | `$this->view->x = …` | lue par `views/scripts/<contrôleur>/<action>.phtml` |
| Les erreurs | `throw new Zend_Controller_Action_Exception(…, 404)` | page d'erreur |

## Les signes d'alerte

- Du SQL construit par concaténation : `fetchRow('id = ' . $id)`. Préférer `find($id)` ou
  `where('id = ?', $id)`.
- Un calcul métier dans l'action : difficile à tester, à extraire dans une classe.
- Des dates calculées en secondes (`/ 86400`, `/ 2592000`) : les mois et les changements d'heure ne tombent pas
  juste.

## À retenir

- Une adresse ZF1 se lit `/module/contrôleur/action/clé/valeur`.
- Entrées, données, sortie, erreurs : les quatre choses à repérer avant de modifier une action.
