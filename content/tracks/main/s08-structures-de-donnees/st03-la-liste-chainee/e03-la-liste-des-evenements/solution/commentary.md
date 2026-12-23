- **`pushBack`** relie l'ancienne queue au nouveau nœud, ou fait du nouveau nœud la tête si la liste est vide. Dans
  les deux cas, il devient la queue.
- **`popFront`** avance la tête. Si la liste devient vide, la queue doit redevenir `null` : sinon le prochain
  `pushBack` s'accrocherait à un nœud qui ne fait plus partie de la liste, et l'élément ajouté serait perdu.
- **`reverse`** retourne les flèches une à une, en sauvegardant la suite avant de la couper. L'ancienne tête devient
  la queue (on la note avant la boucle), et le dernier `$prev` devient la tête.
- Les cas vides et à un élément ne demandent aucun traitement spécial quand la logique est juste : c'est un bon
  signe.
