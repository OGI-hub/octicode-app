# Point de branchement — Trello

Une partie de l'opérationnel vit dans Trello. C'est ici qu'on le branche.

## Correspondance

| Trello        | Domaine                    |
| ------------- | -------------------------- |
| Tableau       | Organisation (`orgId`)     |
| Liste         | Étape de pipeline (`stage`) ou statut de projet |
| Carte         | Opportunité ou projet      |
| Membre        | `owner`                    |
| Date d'échéance | `close` / `due`          |
| Étiquette     | source du lead, type de projet |
| Champ perso   | valeur du deal — **à créer côté Trello s'il n'existe pas** |

## Marche à suivre

1. Créer une clé et un jeton d'API Trello, les mettre dans `.env.local`
   (`TRELLO_KEY`, `TRELLO_TOKEN`).
2. Écrire `client.ts` exportant `fetchPipeline(boardId)` et `fetchProjects(boardId)`.
3. Basculer `ACTIVE_SOURCE` sur `'trello'`.

## Le vrai point de friction

Trello n'a pas de champ « montant » natif. Si la valeur des opportunités n'est pas
déjà dans un Power-Up de champs personnalisés, elle n'existe nulle part de façon
exploitable — elle est dans le titre des cartes ou dans la tête des fondateurs.
C'est à vérifier **avant** d'écrire le connecteur : ça décide si le pipeline chiffré
est alimentable automatiquement ou s'il faut une saisie dans l'application.
