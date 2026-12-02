# OPS-01P : premières connexions réelles à PostgreSQL de recette

- **Date** : 02/12/2026. **Auteur** : POSÉIDON. **Mandant** : ZEUS (GO 3, D-114).
- **Nature** : contrôles seulement. Aucune opération `lire`, `executer` ni `synthetique`. Aucune écriture en base. Aucune donnée de table applicative restituée. Coût nul.
- **Résultat** : **les quatre vérifications échouent** (erreur technique, code de sortie 1), sur la même erreur, **dans la garde du script**, après la connexion. La garde n'est pas passée : aucun accès PostgreSQL n'est activable en l'état. N14 n'est pas fait.
- **Prochaine action** : correction de la garde par DEVOS. **Aucune correction à demander à Kris** à ce stade.

## 1. Préalables [V]

- Branche `main`, HEAD `4fd486514bd5c007d76c147adef4ec9d1eeedf86`. `git status --short` : aucun fichier suivi modifié ; non suivis déjà présents au début de la mission (`.claude/...`, `etudes/ATLAS-E02/`).
- Empreintes (`Get-FileHash -Algorithm SHA256`), identiques à la table de la fiche 06 :

| Fichier | SHA-256 | Conforme |
|---|---|---|
| `outils\pg_acces.ps1` | `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` | oui |
| `outils\pg_acces_commun.ps1` | `62f76d9de2149f9ad605e4e746cbdd858759c34fc4c695b36aabd25f7a3dd5ee` | oui |
| `outils\pg_acces\autorises.json` | `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719` | oui |

## 2. Les quatre vérifications [V : sortie du script et journal]

Lancées l'une après l'autre avec `-Agent POSEIDON`. Journal : `C:\NILS\journaux\pg_acces\pg_acces_journal.jsonl`, quatre lignes.

| # | Opération | Cible | Rôle | Horodatage (UTC) | Sortie | Code journal | Garde G1 à G4 | Durée |
|---|---|---|---|---|---|---|---|---|
| 1 | `verifier` | EOS | `nils_poseidon_lecture` | 18:01:05 | 1 | `technique` | aucun code émis | 814 ms |
| 2 | `verifier` | FANZONE | `nils_poseidon_lecture` | 18:01:13 | 1 | `technique` | aucun code émis | 719 ms |
| 3 | `verifier_ecriture` | EOS | `nils_poseidon_ecriture` | 18:01:22 | 1 | `technique` | aucun code émis | 740 ms |
| 4 | `verifier_ecriture` | FANZONE | `nils_poseidon_ecriture` | 18:01:28 | 1 | `technique` | aucun code émis | 718 ms |

Message expurgé, identique dans les quatre cas :

```
ERREUR : psql a echoue (code 3) : psql:<stdin>:62: ERROR:  permission denied for schema auth
CONTEXT:  PL/pgSQL function inline_code_block line 30 at IF
```

`essai` faux, `reserve` nulle sur les quatre lignes. Même empreinte `sha256_sql` (`3533b3a7...`) sur les quatre.

**Choix de POSÉIDON** : après les échecs 1 et 2, les vérifications 3 et 4 ont été lancées une fois chacune. L'échec n'était ni de pooler, ni de certificat, ni de nom d'utilisateur, et le rôle d'écriture a son propre identifiant, qui n'avait jamais été essayé. Aucune opération n'a été relancée.

## 3. Cause

### Vérifié (lecture du code, empreinte ci-dessus)

- La ligne 30 du bloc de garde correspond à `outils\pg_acces_commun.ps1`, ligne 446 : `IF pg_catalog.to_regclass(v_obj) IS NOT NULL THEN`, dans la boucle des relations interdites (ligne 75). La première valeur de la liste est `auth.users`.
- `ROLES_EOS_RECETTE.sql` n'accorde aucun `USAGE` sur `auth` et retire les droits directs sur les schémas techniques (R5, lignes 88 à 100).

### Déduit [I]

- `to_regclass` sur un nom qualifié exige `USAGE` sur le schéma. Sans ce droit, il lève une erreur au lieu de rendre `NULL`. La garde échoue donc précisément parce que le rôle est borné comme prévu. C'est un **défaut de la garde**, non détectable avec le `psql` simulé des tests hors ligne.
- Les quatre autres relations de la liste (`auth.identities`, `auth.sessions`, `storage.objects`, `vault.decrypted_secrets`) rencontreraient la même erreur si le rôle n'a pas `USAGE` sur leur schéma.
- Le défaut échoue en sûreté : avec `ON_ERROR_STOP`, rien ne s'exécute après l'erreur, et la transaction n'est pas validée.

## 4. Ce que les quatre essais établissent

| Point | Statut | Appui |
|---|---|---|
| Connexion et authentification acceptées pour les deux rôles sur les deux cibles | **vérifié** | une erreur SQL du serveur est revenue dans le bloc de garde, quatre fois |
| Pas de repli `tls_degrade` | **vérifié** pour la configuration utilisée | `reserve` nulle au journal ; le script impose alors `sslmode=verify-full` |
| Format du nom d'utilisateur accepté par le point de connexion pour des rôles personnalisés | **vérifié** (connexion établie) | idem ; aucune valeur lue ni affichée |
| G1 (marqueur présent et non vide), G2 (rôle attendu), G3 (identité de la cible), G4 attributs et appartenances | **déduit** comme passés sur les quatre | ces tests précèdent la ligne 446 dans le même bloc ; aucun n'a levé |
| G4 : relations sensibles, `EXECUTE` interdits, écriture sur les objets de configuration, `CREATE` hors schémas prévus | **non exécutés** | l'erreur interrompt le bloc au premier test de relation |
| Sentinelle d'enveloppe, `ROLLBACK` final, réponse `NILS_PG_VERIFIER_OK` | **non atteints** | idem |
| Mode « session » du pooler | **inconnu** | le script ne le contrôle pas directement |

## 5. N14 (propriétaire de `nils_m` et du schéma de création FanZone)

**Non fait.** La condition (quatre vérifications réussies) n'est pas remplie, et `lire` passe par la même garde. Aucun autre moyen n'a été tenté.

## 6. Déclaré et inconnu

- **Déclaré** [D] : séance 06 faite et quatre fichiers PostgreSQL présents (Kris, D-114).
- **Inconnu** : `NOTICE` ou `WARNING` à l'exécution du SQL des rôles (en particulier R5 et R6) ; propriétaire des schémas de création ; résultat des tests de garde non exécutés (un nouvel échec reste possible après correction) ; attributs `VALID UNTIL` et `CONNECTION LIMIT` effectifs.
- Aucun contenu du dossier restreint n'a été lu directement ni cité. Seul le script y accède.

## 7. Suite proposée

1. **DEVOS** corrige la garde (POSÉIDON ne modifie rien). Piste, à valider : résoudre l'objet par le catalogue (`pg_catalog.pg_class` joint à `pg_catalog.pg_namespace`), puis appeler `has_table_privilege` et `has_any_column_privilege` avec l'**OID**. Cela vaut pour la boucle des lignes 445 à 452 et, par cohérence, pour celle des lignes 460 à 466. Les `to_regclass` de G1 et G3 n'ont pas levé ici.
   - À ne pas faire : accorder `USAGE` sur `auth`, `storage` ou `vault`, ou retirer des relations de la liste. La garde serait affaiblie.
   - Point à surveiller : par OID, un privilège de table détenu sans `USAGE` sur le schéma (par exemple via `PUBLIC`) ferait échouer G4. Ce serait un fait nouveau à instruire, pas à contourner.
   - Les tests hors ligne qui attendent le texte actuel de la garde seront à adapter, avec un cas « schéma sans `USAGE` ».
2. **QUALYS** requalifie, **SECURITY** contrôle le diff, **ZEUS** fusionne sur `main`. L'empreinte de `pg_acces_commun.ps1` changera.
3. **POSÉIDON** rejoue les quatre vérifications, puis N14.
4. Ne pas lancer entre-temps le `verifier` de QUALYS : il emprunte la même garde [I].

**Pour Kris** : rien à corriger sur la connexion, le certificat, les noms d'utilisateur, les mots de passe ou les droits des rôles au vu de ces essais.
