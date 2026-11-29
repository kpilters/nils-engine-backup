# Dépôt du fichier d'exécution M1_01 v2 (v_test := false) — pour confirmation écrite de SECURITY — 27/11/2026
GO de Kris (16:07) : installation réelle de M1_01 v2 sur EOS Recette, M1 seulement. Rien n'est exécuté tant que SECURITY n'a pas confirmé par écrit le diff ci-dessous.
- Fichier validé (essai annulé ratifié) : `M1_01_lecture_carnet_conducteur_v2_PROPOSITION_NON_EXECUTEE.sql`, SHA-256 `ae6d7cc5bb2230f001ef61671dcf4426e624fe57b41e493ce1fc65667c81e237`.
- Fichier d'exécution : `M1_01_lecture_carnet_conducteur_v2_EXECUTION_v_test_false.sql`, 18 663 octets, SHA-256 `c7887fed45cf787b6da15a9a9fe487594a7fbd8def97cac2e673d58ae13e0f04`.
- Diff : une seule ligne (ligne 7) : ` v_test boolean := true;` → ` v_test boolean := false;` (`DIFF_M1_01_v2_vers_EXECUTION.txt`, SHA-256 `04a4d3f3ef62cd1656975ac768abcef20934d313b5b2c7e4d6bedb1cff1e7616`).
- Mode d'exécution prévu : exécution du fichier tel quel, avec vérification SHA-256 juste avant. L'outil `psql` n'est pas disponible côté CORE ; si l'outil de requête Supabase est utilisé, CORE apportera la preuve de correspondance du texte transmis avec le fichier (voir ci-dessous). SECURITY peut préférer exécuter elle-même depuis `psql` : à indiquer dans sa confirmation.
- Preuve de correspondance (méthode proposée) : avant l'envoi, comparaison ligne à ligne et empreinte du texte reproduit par CORE ; après exécution, relevé complet du catalogue (rôles, ACL, policies, définition de la fonction) comparé à l'attendu de la séquence § 14 (étape 3). Le script compare lui-même avant/après et s'annule en cas d'écart (tout est dans un bloc atomique).
- Après exécution : dépôt de la sortie et du relevé, transmission à SECURITY pour ratification immédiate. Toute divergence = arrêt.
Hors périmètre : M2, credential, appel Cloud, workflow.
