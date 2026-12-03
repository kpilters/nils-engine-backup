# Ce que la documentation de Claude Code dit du contexte et des permissions

Relevé par ZEUS le 03/12/2026 d'après le rapport d'un agent de documentation (pages `model-config`, `sub-agents`, `permission-modes`, `permissions`, `settings`, `desktop` de code.claude.com/docs). **Déclaré** : lu par un agent, non essayé sur ce poste, version installée non vérifiée. [D] écrit dans la documentation ; [I] déduit ; [N] non documenté ou non lu. Ce fichier n'est pas un réglage.

## Contexte et compactage

- [D] Seuil réglable par `/autocompact <valeur>` (sauvegardé dans les réglages utilisateur, par modèle), par la clé `autoCompactWindow` du réglage utilisateur, par `--autocompact`, ou par la variable `CLAUDE_CODE_AUTO_COMPACT_WINDOW`, qui prime sur le reste. Minimum 100 000 ; formes `500k`, `1M` ; plafonné à la fenêtre du modèle.
- [D] Défaut `auto` sur les modèles à fenêtre de 1M : compactage vers 400k (effectif vers 367k).
- [D] **Par sous-agent : champ `autoCompactWindow` dans l'en-tête de la définition d'agent** (version 2.1.296 ou plus récente). Le sous-agent compacte sur son propre contexte ; sa fenêtre dépend de son propre modèle. [N] Héritage quand le champ est omis.
- [D] Modèle d'un sous-agent : paramètre de l'appel, puis champ `model` de la définition, puis variable, puis modèle de la session. [N] Suffixe `[1m]` accepté dans ce champ.
- [D] Pas de majoration de tarif au-delà de 200k pour le 1M (sauf Haiku 5.5, plus cher au-delà de 100k) ; un compactage plus tôt réduit les jetons des longues sessions ; le compactage résume et peut perdre des détails. [N] Aucune mesure de qualité 1M contre 400k.
- Sur ce poste [V, sortie de commande] : Kris a lancé `/autocompact`, réponse « Autocompact set to 1M tokens for the models that were on auto ». [I] Les modèles en `auto` sont désormais à 1M.

## Permissions en mode auto

- [D] Les règles `allow` **larges** (`Bash(*)`, `PowerShell(*)`, interpréteurs avec joker, règles `Agent`, enveloppes avec joker seul) sont **écartées** à l'entrée en mode auto. Les règles **étroites** (exemple documenté : `Bash(npm test)`) restent actives et se résolvent avant le contrôle automatique.
- [D] Exceptions qui passent encore par le contrôle ou par une question : écriture dans un chemin protégé, suppressions critiques, outils MCP à interaction obligatoire, règle `ask` sur contenu, lecture sur chemin réseau.
- [D] Lectures seules et modifications dans le dossier de travail : approuvées d'office, sauf chemins protégés.
- [D] `autoMode` (dont `environment`, `allow`) ne vaut que dans le réglage utilisateur ou géré. `classifyAllShell` envoie tout au contrôle. [N] `soft_deny`, `hard_deny`, évaluation des commandes composées.
- [D] Un sous-agent hérite du mode de la session parente.
- [D] Un refus (`deny`) prime ; les listes se cumulent entre fichiers.
- **Aucune règle ne garantit l'absence de refus.** Le mode qui désactive les contrôles existe dans la documentation ; **il est exclu** : Kris a demandé aucun contournement des contrôles automatiques (D-210).
