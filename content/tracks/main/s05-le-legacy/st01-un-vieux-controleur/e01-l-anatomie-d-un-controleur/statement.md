## Exemple commenté : le contrôleur du TCO

FlottO a dix ans. Ses écrans suivent le modèle **Zend Framework 1** (ZF1) : une adresse
`/module/contrôleur/action/paramètre/valeur` appelle une méthode `…Action()` d'une classe `…Controller`.

Dans le contrôleur ci-contre (première question), repère :

- **l'entrée** : `$this->_getParam('id')` lit un paramètre de l'adresse ou du formulaire, donc une donnée
  contrôlée par l'utilisateur ;
- **les données** : `Fleet_Model_DbTable_Vehicles` est une passerelle vers la table `vehicles` ; `fetchRow`
  renvoie une ligne dont les colonnes sont des propriétés (`$vehicle->price`) ;
- **la sortie** : tout ce qui est rangé dans `$this->view` est affiché par le script de vue associé.

Le calcul du TCO est mêlé au reste : c'est typique du code de cette époque. Réponds aux questions pour le lire
comme un relecteur attentif.
