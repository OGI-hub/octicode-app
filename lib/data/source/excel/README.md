# Point de branchement — Excel

La finance et la facturation vivent aujourd'hui dans des classeurs Excel.
C'est ici qu'on les branche, sans toucher aux écrans.

## Ce qui vient d'Excel

| Entité du domaine | Type          | Onglet attendu |
| ----------------- | ------------- | -------------- |
| Factures          | `Invoice`     | `Factures`     |
| Paiements         | `Payment`     | `Paiements`    |
| Échéanciers       | `PlanStruct`  | `Echeanciers`  |
| Clients           | `Client`      | `Clients`      |

## Mapping des colonnes

Renseigner ce tableau à partir d'un vrai classeur avant d'écrire le parseur —
c'est la seule information qui manque aujourd'hui.

| Colonne Excel | Champ | Remarque |
| ------------- | ----- | -------- |
| ?             | `num` | identifiant de facture, doit être unique |
| ?             | `client` | à rapprocher de `Client.name` — prévoir une table de correspondance |
| ?             | `total` | montant hors taxes, dans la devise de base de l'entité |
| ?             | `paid` | cumul des paiements rapprochés |
| ?             | `due` | date d'échéance |

## Marche à suivre

1. Ajouter `xlsx` (ou `exceljs`) aux dépendances.
2. Écrire `parse.ts` exportant `readInvoices(buffer): Invoice[]`, etc.
3. Basculer `ACTIVE_SOURCE` sur `'excel'` dans `lib/data/source/index.ts`.
4. Les écrans ne changent pas.

## Deux pièges connus

- **Devise.** OctiStart et OctiSight facturent en GBP, OctiCode et OctiGrowth en MAD.
  Si les classeurs mélangent les entités, il faut un champ `orgId` par ligne — sinon
  les totaux du dashboard sont faux sans être visiblement faux.
- **Rapprochement client.** Excel identifie les clients par leur nom en toutes lettres.
  Une faute de frappe crée un client fantôme. Prévoir un rapprochement tolérant
  plus une liste des lignes non rapprochées.
