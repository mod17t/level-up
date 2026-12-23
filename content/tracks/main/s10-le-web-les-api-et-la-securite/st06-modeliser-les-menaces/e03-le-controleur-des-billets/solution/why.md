Fuite : la vérification du propriétaire (ou de l'admin) dans `show`, testée par « billet d'un autre → 404 ».
Altération : la propriété exigée dans `transfer`, testée par le transfert du billet d'un autre ; et l'état
(utilisé, non transférable) testé par 409. Usurpation : le jeton anti-CSRF, testé sans jeton et avec le jeton d'un
autre. Privilège : le rôle `controleur` dans `scan`, testé avec un client et un admin. Répudiation : les lignes
d'audit, vérifiées après chaque opération réussie et absentes après un refus.
