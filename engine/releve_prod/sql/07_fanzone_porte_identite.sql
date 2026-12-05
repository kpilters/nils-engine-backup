-- NILS — FanZone Production : porte « identite » (fiche de saisie §3). Premier appel de la porte. Résultat lu par Kris seul.
select nils_consultation.consulter('<MON_COMPTE>'::uuid, 'identite', '{}');
