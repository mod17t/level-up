package silice;

import java.lang.reflect.Array;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayDeque;
import java.util.Collection;
import java.util.Collections;
import java.util.Deque;
import java.util.IdentityHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Mesure ce que deux versions partagent, sans connaître la structure : on suit toutes les références, et on
 * reconnaît un objet partagé à son identité (==).
 */
public final class Partage {
    private Partage() {
    }

    /**
     * Le nombre d'objets que l'on atteint depuis apres et pas depuis avant. Une collection ou un tableau compte
     * pour un objet, plus un par élément : le recopier se voit. Les chaînes et les nombres ne comptent pas.
     */
    public static int objetsNouveaux(Object avant, Object apres) {
        Set<Object> connus = Collections.newSetFromMap(new IdentityHashMap<>());
        parcourir(avant, connus);
        return parcourir(apres, connus);
    }

    private static int parcourir(Object depart, Set<Object> vus) {
        int poids = 0;
        Deque<Object> aVoir = new ArrayDeque<>();
        voir(depart, aVoir);
        while (!aVoir.isEmpty()) {
            Object objet = aVoir.pop();
            if (!vus.add(objet)) {
                continue;
            }
            poids += 1;
            if (objet instanceof Collection<?> collection) {
                poids += collection.size();
                collection.forEach(element -> voir(element, aVoir));
            } else if (objet instanceof Map<?, ?> map) {
                poids += map.size();
                map.forEach((cle, valeur) -> {
                    voir(cle, aVoir);
                    voir(valeur, aVoir);
                });
            } else if (objet instanceof Optional<?> optionnel) {
                optionnel.ifPresent(contenu -> voir(contenu, aVoir));
            } else if (objet.getClass().isArray()) {
                poids += Array.getLength(objet);
                if (objet instanceof Object[] tableau) {
                    for (Object element : tableau) {
                        voir(element, aVoir);
                    }
                }
            } else {
                champs(objet, aVoir);
            }
        }
        return poids;
    }

    private static void voir(Object objet, Deque<Object> aVoir) {
        if (objet != null && !(objet instanceof String) && !(objet instanceof Number) && !(objet instanceof Boolean) && !(objet instanceof Character)) {
            aVoir.push(objet);
        }
    }

    private static void champs(Object objet, Deque<Object> aVoir) {
        for (Class<?> c = objet.getClass(); c != null && c.getPackageName().equals("silice"); c = c.getSuperclass()) {
            for (Field champ : c.getDeclaredFields()) {
                if (Modifier.isStatic(champ.getModifiers()) || champ.getType().isPrimitive()) {
                    continue;
                }
                try {
                    champ.setAccessible(true);
                    voir(champ.get(objet), aVoir);
                } catch (IllegalAccessException e) {
                    throw new IllegalStateException(e);
                }
            }
        }
    }
}
