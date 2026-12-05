-- NILS — FanZone Production : première lecture de données par la porte. Seulement après l'étape bloquante réussie.
select nils_consultation.consulter('<MON_COMPTE>'::uuid, 'index_joue', '{}');
