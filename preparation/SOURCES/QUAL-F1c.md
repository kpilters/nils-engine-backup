# QUAL-F1c : constat de la phrase du point 6 (F1-FIN, 04/12/2026)

QUALYS, mission F1-FIN (ZEUS). **Lecture seule** (Read, Grep ; écriture de ce seul fichier). Aucune commande, aucune empreinte, aucune requalification. Indépendance fonctionnelle seulement (même compte Windows que DEVOS).
Pièces lues : `preparation\SOURCES\PROC-UNIQUE.md` (en entier), `QUAL-F1b.md` (en entier), `QUAL-F1.md` (passages T1 à T3).

## Verdict F-1 : ACCEPTÉ (constat par lecture, dans les limites ci-dessous)

- **Phrase de QUAL-F1b §3** : présente ligne 30 de PROC-UNIQUE, identique mot pour mot, placée en fin du point 6 des Précisions (D-502), après « Aucun de ces renvois ne dispense des gestes 1 et 5. ». Aucun texte après elle dans le point 6.
- **T1** (ligne 71), **T2** (ligne 46), **T3** (ligne 195) : toujours présents, identiques au texte de QUAL-F1, à leur place.
- Le motif du refus de QUAL-F1b (point 6 en conflit avec le §E) est levé : le point 6 déclare désormais que les passages périmés au §E ne se suivent jamais et renvoie au paragraphe « Prévalence ».

**Limites** : pas de diff ni d'empreinte. La lecture n'établit donc pas l'absence d'autre modification ni l'intégrité du fichier. `empreintes.js --verif`, `essais_mise_en_service.js` et le contrôle des colonnes de `sql\01` restent **non faits** par les agents. Les conditions hors F-1 de QUAL-F1 restent valables. L'acceptation cesse si T1, T2, T3 ou la phrase du point 6 sont modifiés.
