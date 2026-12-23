/* Pannes de mémoire commandées par les tests. */
#ifndef SURVEILLANCE_H
#define SURVEILLANCE_H

/* La n-ième demande de mémoire à partir de maintenant échoue (1 : la prochaine ; 0 : aucune). */
void panne_a_la_demande(long n);

/* Toutes les demandes échouent, jusqu'à panne_a_la_demande(0). */
void panne_totale(void);

#endif
