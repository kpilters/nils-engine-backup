# Séance SQL de Kris : recette seulement

Préparée par SECURITY le 03/12/2026. Valable jusqu'au 10/12/2026 inclus pour la partie 1. Avis : `SEC-GR-FINAL.md`.

**Avant de commencer** : ZEUS vous a confirmé que les fichiers sont enregistrés au dépôt.

**Règle unique** : au moindre écart, arrêtez-vous. Ne corrigez rien, ne relancez rien, n'utilisez pas l'assistant IA de l'éditeur.

## Partie 1 : graphe EOS (GR-A)

### Étape 0 : le bon projet

Dans Supabase, ouvrez le projet et lisez son nom : il doit désigner **EOS** et contenir **Recette**. Ni FanZone, ni production. Ouvrez l'éditeur SQL, avec le rôle proposé par défaut (`postgres`).

### Étape 1 : essai (tout est annulé à la fin)

Dans PowerShell, vérifiez le fichier :

```powershell
(Get-FileHash -Algorithm SHA256 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_essai.sql").Hash.ToLower()
```

Attendu, exactement :
`fa12b1f69f23f28060e8a3e6e1ebc2b89cbd7b841a1c4db8f9043ecabbbd6cc3`

Copiez le fichier :

```powershell
Get-Content -Raw -Encoding UTF8 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_essai.sql" | Set-Clipboard
```

Dans une **nouvelle requête vide**, collez. La dernière ligne (vers la ligne 20673) doit être :
`select 'GR_A_essai : installation et retrait passes, transaction annulee' as resultat;`

Sans rien sélectionner, exécutez une fois et attendez.

**Résultat attendu**, une ligne, colonne `resultat` :
`GR_A_essai : installation et retrait passes, transaction annulee`

Autre chose, y compris « Success. No rows returned » : arrêt, pas d'installation.

### Étape 2 : installation (seulement après un essai réussi)

```powershell
(Get-FileHash -Algorithm SHA256 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_install.sql").Hash.ToLower()
```

Attendu :
`46b53b054bb660dc2312a18a8e738fe09442808a1d66e69d60e26902c7d38bf9`

```powershell
Get-Content -Raw -Encoding UTF8 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_install.sql" | Set-Clipboard
```

Nouvelle requête vide, collez. Dernière ligne (vers la ligne 20451) :
`select 'GR_A_install : installation validee' as resultat;`

Exécutez une fois.

**Résultat attendu** :
`GR_A_install : installation validee`

Ensuite, ne chargez rien d'autre dans le graphe (en particulier NPE) pendant le chantier : le retrait deviendrait impossible.

### Fenêtres de l'éditeur

- S'il demande de confirmer une opération « destructrice » : vous pouvez confirmer.
- S'il propose de **modifier** le script (par exemple activer lui-même la sécurité des lignes) : choisissez d'exécuter sans modification. Si ce choix n'existe pas, annulez.
- Ne partagez pas la requête enregistrée.

### En cas d'erreur

| Ce que vous voyez | Ce que vous faites |
|---|---|
| Empreinte différente, mauvais projet | n'exécutez rien |
| Message d'erreur (souvent « GR-A … ») | arrêt ; notez la **première ligne** seulement |
| Script refusé pour sa taille | arrêt ; ne le découpez pas |
| Page figée, délai dépassé, connexion coupée | arrêt ; **ne relancez pas** ; l'équipe vérifiera l'état en lecture |

### Retrait (seulement sur anomalie après installation, ou si vous voulez revenir en arrière)

```powershell
(Get-FileHash -Algorithm SHA256 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_retrait.sql").Hash.ToLower()
```

Attendu :
`8dad0083b89605238f3fd6d2b24a55e477b048285c7396dbb5f6d4c29710552a`

```powershell
Get-Content -Raw -Encoding UTF8 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_retrait.sql" | Set-Clipboard
```

Même méthode, même projet. **Résultat attendu** : `GR_A_retrait : retrait valide`

Si le retrait refuse : arrêt. N'exécutez **pas** `GR_A_fermeture.sql`, non autorisé à ce stade.

### Ce que vous me rapportez (sans aucune donnée)

- Nom du projet vérifié : oui ou non.
- Pour chaque script lancé : empreinte identique (oui ou non), heure.
- Le message `resultat`, ou la première ligne de l'erreur.
- Toute fenêtre inattendue et votre choix.

Pas de capture d'écran, pas de ligne de table, pas de lignes « DETAIL » d'une erreur, pas d'adresse ni de clé du projet.

## Partie 2 : MNÉMO (une seule opération : l'échéance SYNTH-E1)

### 2.1 Carnet V2

**Abandonné pour cette séance** : le chantier MNÉMO est en sommeil. N'exécutez aucun script « V2_CARNET ».

### 2.2 Échéance des comptes d'essai SYNTH-E1

Préparée par SECURITY le 03/12/2026. Valable jusqu'au 17/12/2026 inclus. Avis : `preparation\MNEMO\SEC-ECH_avis.md`.

**Ce que cela fait** : sept comptes d'essai fictifs de la recette peuvent aujourd'hui être lus jusqu'en 2099. Cette opération ramène leur date de fin à 2020 : ils sont alors expirés. Rien d'autre n'est modifié ni supprimé. Leur jeton n'est ni changé ni affiché.

Cette opération peut se faire à la suite de la partie 1 réussie, ou seule un autre jour. Si la partie 1 s'est arrêtée sur un écart, ne faites pas la partie 2 le même jour.

#### Avant de commencer : trois conditions

1. ZEUS vous a confirmé que les fichiers de l'échéance sont enregistrés dans le dépôt principal.
2. À votre connaissance, plus rien n'a besoin de lire ces comptes d'essai : traitement de nuit (Hermes, PSYCHÉ), évaluation ou pilote de PSYCHÉ, automatisation n8n, tâche de votre poste, requête enregistrée, contrôle de supervision. Au moindre doute, ne lancez rien et dites-le à ZEUS.
3. Aucun essai n'est en cours sur ces comptes. **Après l'échéance, plus aucun tour ne doit être réservé ni lancé sur eux**, y compris les deux tours de vérification prévus autrefois. Un seul tour réservé peut rendre le retour en arrière impossible.

Les sept comptes : `s-e1-a-f1`, `s-e1-a-f2`, `s-e1-a-nofiche`, `s-e1-a-compte`, `s-e1-a-maj`, `s-e1-b-f1`, `s-e1-mism`.

#### Méthode pour chaque fichier

Vérifiez d'abord le projet comme à l'étape 0 de la partie 1 (**EOS**, **Recette**, rôle `postgres`). Puis, pour chaque étape : lancez la commande de vérification ; si l'empreinte est identique, lancez la commande de copie ; collez dans une **nouvelle requête vide** ; sans rien sélectionner, exécutez **une fois**. Les règles des fenêtres de l'éditeur (partie 1) s'appliquent.

#### Étape A : essai (tout est annulé à la fin)

```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\echeance_synth_e1\ECH_E1_01_echeance_PROPOSITION_ESSAI_ANNULE.sql").Hash.ToLower()
```

Attendu :
`89a36c327550d9bb3a858b4871b1742989be8b9022386870bb0c9fadc0ba69e2`

```powershell
Get-Content -Raw -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\echeance_synth_e1\ECH_E1_01_echeance_PROPOSITION_ESSAI_ANNULE.sql" | Set-Clipboard
```

Vers la ligne 11 vous devez lire `v_test boolean := true;`. Dernière ligne (vers la ligne 80) : `end $q$;`

**Résultat attendu : un message d'erreur, et c'est normal.** Il contient :
`TEST_ANNULE : 7 baux SYNTH-E1 mis a echeance puis annules ; ancienne valeur 2099-01-01 00:00:00+00 sur les 7 ; autres lignes et tables identiques`

Un autre message (commençant par `STOP`, `ECHEC` ou autre), ou une réussite sans erreur : arrêt.

#### Étape B : contrôle après l'essai (lecture seule)

```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\echeance_synth_e1\ECH_E1_03_controle_LECTURE_SEULE.sql").Hash.ToLower()
```

Attendu :
`5847498573a493c781098cadc22551db0a37d23e3a935bef3c673d05057cedf5`

```powershell
Get-Content -Raw -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\echeance_synth_e1\ECH_E1_03_controle_LECTURE_SEULE.sql" | Set-Clipboard
```

Dernière ligne (vers la ligne 39) : `order by s.cible desc nulls last, s.session_id;`

**Résultat attendu** : un tableau. Colonne `verdict` : `BAIL_2099_EN_PLACE` sur chaque ligne. Sept lignes ont `cible` à vrai ; `echues` = 0, `en_2099` = 7, `en_cours` = 7. D'autres lignes avec `cible` à faux peuvent apparaître.

Tout autre verdict : arrêt, pas d'échéance.

#### Étape C : échéance réelle (seulement après A et B conformes)

```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\echeance_synth_e1\ECH_E1_01_echeance_EXECUTION_v_test_false.sql").Hash.ToLower()
```

Attendu :
`f169098db6ba37890978393bd41bc9cfe83c08536643de1f61cf7a6fbb4acc12`

```powershell
Get-Content -Raw -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\echeance_synth_e1\ECH_E1_01_echeance_EXECUTION_v_test_false.sql" | Set-Clipboard
```

Vers la ligne 11 vous devez lire `v_test boolean := false;`. Dernière ligne (vers la ligne 80) : `end $q$;`

**Résultat attendu** : réussite sans erreur (par exemple « Success. No rows returned »). Un message `ECHEANCE_APPLIQUEE` peut s'afficher ou non. La preuve est l'étape D.

Toute erreur : arrêt.

#### Étape D : contrôle final (lecture seule)

Même fichier et même empreinte qu'à l'étape B.

**Résultat attendu** : `verdict` = `ECHEANCE_CONFORME` sur chaque ligne ; sept lignes avec `cible` à vrai ; `echues` = 7, `en_2099` = 0, `en_cours` = 0.

Tout autre verdict : arrêt.

#### En cas d'écart

| Ce que vous voyez | Ce que vous faites |
|---|---|
| Empreinte différente, fichier introuvable, mauvais projet | n'exécutez rien |
| `STOP : …` | arrêt ; le script n'a rien écrit ; notez la première ligne |
| `ECHEC : …` ou autre erreur | arrêt ; notez la première ligne seulement |
| Page figée, délai dépassé, connexion coupée | arrêt ; **ne relancez pas** |
| `HORS_RECETTE` ou `NON_CONFORME` | arrêt ; ne réparez rien |

#### Retour en arrière (seulement sur anomalie après une étape C réussie)

Il rouvre les sept comptes jusqu'en 2099. Ne l'utilisez que si quelque chose a réellement besoin d'eux, ou si SECURITY vous le demande. D'abord l'essai :

```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\echeance_synth_e1\ECH_E1_02_retour_PROPOSITION_ESSAI_ANNULE.sql").Hash.ToLower()
```

Attendu :
`9d1db4d5cddfb16ed90e460ddea38848f5b7be340ab0bca56be3c9c27d90d1dd`

```powershell
Get-Content -Raw -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\echeance_synth_e1\ECH_E1_02_retour_PROPOSITION_ESSAI_ANNULE.sql" | Set-Clipboard
```

Message attendu (erreur normale) :
`TEST_ANNULE : 7 baux SYNTH-E1 restaures puis annules ; autres lignes et tables identiques`

Puis, seulement après ce message, le retour réel :

```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\echeance_synth_e1\ECH_E1_02_retour_EXECUTION_v_test_false.sql").Hash.ToLower()
```

Attendu :
`5be1f6a29ba16af1d09ffd2ad01f5c3acfda148286e98a4ed9a55c0c40f24b11`

```powershell
Get-Content -Raw -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\echeance_synth_e1\ECH_E1_02_retour_EXECUTION_v_test_false.sql" | Set-Clipboard
```

Attendu : réussite sans erreur. Relancez ensuite le contrôle (étape B) : `BAIL_2099_EN_PLACE`.

Si le retour affiche `STOP` : arrêt, n'insistez pas.

#### Ce que vous rapportez pour la partie 2

Comme pour la partie 1. Pour les contrôles : le `verdict` et les trois nombres `echues`, `en_2099`, `en_cours`, sans recopier le tableau.
