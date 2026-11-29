#!/usr/bin/env python3
"""verifier_connexion_mnemo_e2.py (verificateur v2.4) -- MEMORY / SECURITY -- EOS RECETTE uniquement. LECTURE SEULE, aucun secret, aucune donnee de joueur affichee.
Reprend integralement le verificateur r2v34 (TLS, marqueur EOS Recette, login mnemo_nuit, aucune ecriture directe, signatures R2 v3.4 rev. B) et AJOUTE :
 - C-9 : etat des droits d'EXECUTE de mnemo_nuit sur les fonctions d'oubli et d'engagement (liste exacte des surcharges executables) :
        --c9 avant : constat avant retrait (carnet_oublier a 4 arguments executable : A RETIRER, signale) ;  --c9 apres : carnet_oublier NON executable, seule carnet_oublier_ligne a 9 arguments l'est ;
 - vue de consolidation (optionnel) : comptages par classe de fixtures sous le VRAI login mnemo_nuit (comptages seulement) :
        --vue lot1 (etat attendu apres le lot 1 : 40 tours = 16 R2G + 16 R2 + 8 CORE, md5 des ids 28b9f1ec..., aucun SYNTH-E1) | --vue lot1bis (etat attendu apres le lot 1 bis : la vue passe de 40 a 0 tour R2/R2G/CORE ; seuls des tours SYNTH-E2 peuvent subsister)
Usage : python verifier_connexion_mnemo_e2.py apres --c9 avant|apres [--vue lot1|lot1bis]
        python verifier_connexion_mnemo_e2.py avant --c9 avant      (avant le GO SQL R2 v3.4 : historique, conserve tel quel)
Codes de sortie : 0 conforme ; 1 au moins un controle en echec ; 2 connexion impossible ; 3 erreur inattendue.
Prerequis : pip install "psycopg[binary]"."""
import os, re, sys
MD5_LOT1 = "28b9f1eca875db86f8a3c26d876c6c7e"      # lot 1 applique : 40 ids (41-56, 73-88, 9000001-9000008), preuves CORE et releve SECURITY du 27/11/2026


def controler_dsn(dsn):
    if not dsn: return "variable MNEMO_DSN absente (ouvrir un nouveau terminal apres Configurer_secret_mnemo.ps1)"
    if re.search(r"(^|[\s?&])password\s*=", dsn, re.I) or re.match(r"^\w+://[^/@]*:[^/@]*@", dsn): return "le DSN contient un mot de passe : refuse (utiliser pgpass.conf)"
    if not re.search(r"sslmode\s*=\s*(require|verify-ca|verify-full)", dsn, re.I): return "le DSN doit imposer TLS (sslmode=require au minimum)"
    return None


def controler_pgpass(ligne, dsn):
    import subprocess, getpass
    print("INFO compte d'execution : " + getpass.getuser() + " (le secret est propre a ce compte ; une tache planifiee sous un autre compte doit etre verifiee sous CE compte)")
    if os.name != "nt":
        print("INFO controle pgpass.conf Windows ignore (systeme non Windows)")
        return
    chemin = os.environ.get("PGPASSFILE") or os.path.join(os.environ.get("APPDATA", ""), "postgresql", "pgpass.conf")
    ligne("pgpass.conf present", os.path.isfile(chemin), chemin)
    if not os.path.isfile(chemin):
        return
    ligne("pgpass.conf hors dossier synchronise", not re.search(r"OneDrive|Google|Dropbox|Mon Drive", chemin, re.I))
    try:
        acl = subprocess.run(["icacls", chemin], capture_output=True, text=True, timeout=20).stdout
        large = re.findall(r"(Everyone|Tout le monde|BUILTIN\\Users|Utilisateurs|Authenticated Users|Utilisateurs authentifi)", acl, re.I)
        ligne("pgpass.conf : aucun droit pour Everyone/Users/Authenticated Users", not large, ", ".join(sorted(set(large))))
    except Exception as e:
        ligne("pgpass.conf : lecture des droits (icacls)", False, "impossible : " + type(e).__name__)
    hote = re.search(r"host=(\S+)|@([^:/?\s]+)", dsn or ""); port = re.search(r"port=(\d+)|:(\d+)/", dsn or ""); usr = re.search(r"user=(\S+)|//([^@/:]+)@", dsn or "")
    h = next((g for g in (hote.groups() if hote else ()) if g), None); p = next((g for g in (port.groups() if port else ()) if g), None); u = next((g for g in (usr.groups() if usr else ()) if g), None)
    if h and p and u:
        motif = f"{h}:{p}:"
        try:
            with open(chemin, encoding="utf-8") as f:
                ligne("pgpass.conf : ligne correspondant a l'hote, au port et a l'utilisateur", any(l.startswith(motif) and f":{u}:" in l for l in f))
        except Exception as e:
            ligne("pgpass.conf : lecture", False, type(e).__name__)


def classer_erreur_connexion(msg):
    m = (msg or "").lower()
    if "password authentication failed" in m or "authentication failed" in m: return "authentification refusee : mot de passe de pgpass.conf different de celui du role, ou identifiant (suffixe .projet) incorrect"
    if "ssl" in m and ("required" in m or "not support" in m or "certificate" in m or "handshake" in m): return "negociation TLS impossible : le serveur ou le pooler n'a pas accepte la connexion chiffree (ne PAS passer en sslmode=disable)"
    if "timeout" in m or "timed out" in m: return "delai depasse : reseau, pare-feu ou port 5432 (Session pooler) bloque"
    if "could not translate host" in m or "name or service not known" in m or "getaddrinfo" in m: return "nom d'hote introuvable : verifier l'hote du Session pooler dans MNEMO_DSN"
    if "too many" in m or "max client" in m or "connection limit" in m: return "limite de connexions du role atteinte (mnemo_nuit : 2 connexions) : fermer les sessions ouvertes"
    if "tenant or user not found" in m: return "projet ou utilisateur inconnu du pooler : verifier le suffixe .<ref projet> de l'utilisateur"
    return "connexion impossible (cause non classee)"


ETAT = (sys.argv[1] if len(sys.argv) > 1 else "")


def option(nom, defaut=None):
    a = sys.argv[1:]
    if nom in a and a.index(nom) + 1 < len(a): return a[a.index(nom) + 1]
    return defaut


C9 = option("--c9")
VUE = option("--vue")


def main():
    if ETAT not in ("avant", "apres"):
        sys.exit("usage : python verifier_connexion_mnemo_e2.py avant|apres --c9 avant|apres [--vue lot1|lot1bis]")
    if C9 not in ("avant", "apres"): sys.exit("usage : --c9 avant|apres est obligatoire (etat attendu du droit sur carnet_oublier)")
    if VUE not in (None, "lot1", "lot1bis"): sys.exit("usage : --vue lot1|lot1bis")
    dsn = os.environ.get("MNEMO_DSN")
    err = controler_dsn(dsn)
    if err: sys.exit("ECHEC : " + err)
    try:
        import psycopg
    except ImportError:
        sys.exit('ECHEC : psycopg absent. Lancer : pip install "psycopg[binary]"')
    ok = True

    def ligne(nom, bon, detail=""):
        nonlocal ok
        ok = ok and bon
        print(("OK " if bon else "ECHEC ") + nom + (f" ({detail})" if detail else ""))

    def info(texte):
        print("INFO " + texte)

    controler_pgpass(ligne, dsn)
    try:
        c = psycopg.connect(dsn, autocommit=True, connect_timeout=15)
    except psycopg.Error as e:
        brut = (str(e).strip().splitlines() or [""])[0][:160]
        print("ECHEC connexion : " + classer_erreur_connexion(str(e)))
        print("      message du client (sans secret) : " + brut)
        print("\nRESULTAT : connexion impossible : ne pas lancer de nuit, transmettre ce rapport a SECURITY")
        sys.exit(2)

    # R-V1 (SECURITY, 28/11/2026) : session en LECTURE SEULE avant toute requete (en plus du code SELECT seul)
    try:
        c.execute("set default_transaction_read_only = on")
        ro = c.execute("show transaction_read_only").fetchone()[0]
    except psycopg.Error as e:
        print("ECHEC session lecture seule : " + (str(e).strip().splitlines() or [""])[0][:120])
        print("\nRESULTAT : session non mise en lecture seule : aucune requete de controle lancee")
        sys.exit(2)
    ligne("session en lecture seule (default_transaction_read_only=on)", ro == "on", "transaction_read_only = " + str(ro))
    if ro != "on":
        print("\nRESULTAT : session non mise en lecture seule : aucune requete de controle lancee")
        sys.exit(2)

    def un(sql, params=None):
        return c.execute(sql, params).fetchone()[0]

    def controle(nom, fonction, attendu_ok=lambda r: bool(r), detail=lambda r: ""):
        """Execute un controle isole. Une erreur SQL = une ligne ECHEC explicite, la session reste utilisable (autocommit)."""
        try:
            r = fonction()
        except psycopg.errors.InsufficientPrivilege as e:
            ligne(nom, False, "droit manquant pour ce login : " + (str(e).strip().splitlines() or [""])[0][:100])
            return None
        except psycopg.Error as e:
            ligne(nom, False, "erreur SQL " + type(e).__name__ + " : " + (str(e).strip().splitlines() or [""])[0][:100])
            return None
        ligne(nom, attendu_ok(r), detail(r))
        return r

    try:
        with c:
            qui = controle("login mnemo_nuit", lambda: un("select session_user"), lambda r: r == "mnemo_nuit", lambda r: r)

            # --- TLS, segment 1 : W3 -> Session pooler (libpq cote client) : BLOQUANT ---
            def tls_client():
                pg = c.pgconn
                utilise = bool(pg.ssl_in_use)
                def attr(nom):
                    for cle in (nom, nom.decode()):          # selon l'implementation (binary/c/python) : octets ou texte
                        try:
                            v = pg.ssl_attribute(cle)
                        except Exception:
                            continue
                        if isinstance(v, (bytes, bytearray)): v = v.decode()
                        if v: return str(v)
                    return None
                return utilise, attr(b"protocol"), attr(b"cipher")
            # BLOQUANT : libpq declare la liaison chiffree (ssl_in_use) ET le protocole, s'il est lisible, n'est pas obsolete.
            # Un protocole non lisible n'est PAS une preuve d'absence de TLS : il est signale en information (faux negatif de la v2 corrige).
            def tls_ok(r):
                return bool(r[0]) and (r[1] is None or r[1] in ("TLSv1.2", "TLSv1.3"))
            r = controle("connexion chiffree W3 -> Session pooler (libpq ssl_in_use)", tls_client, tls_ok,
                         lambda r: f"ssl_in_use={r[0]}, protocole={r[1] or 'non lisible'}, chiffrement={r[2] or 'non lisible'}")
            if r and r[0] and r[1] is None:
                info("protocole TLS non lisible via ssl_attribute : chiffrement attesté par ssl_in_use=True et sslmode=require (information, non bloquant)")
            mode = re.search(r"sslmode\s*=\s*([\w-]+)", dsn, re.I)
            if mode and mode.group(1).lower() == "require":
                info("sslmode=require : chiffre, mais le certificat du pooler n'est pas verifie (verify-full avec la racine Supabase = renforcement possible, voir reserves SECURITY)")

            # --- TLS, segment 2 : Session pooler -> PostgreSQL (vu par le serveur) : INFORMATION ---
            try:
                s = c.execute("select ssl, version from pg_stat_ssl where pid = pg_backend_pid()").fetchone()
                if s is None:
                    info("segment Session pooler -> PostgreSQL : pg_stat_ssl ne rend aucune ligne pour ce processus (visibilite limitee ou processus du pooler) : non determinable ici")
                elif s[0]:
                    info(f"segment Session pooler -> PostgreSQL : chiffre ({s[1]})")
                else:
                    info("segment Session pooler -> PostgreSQL : NON chiffre selon pg_stat_ssl (liaison interne pooler/base de la plateforme, hors perimetre W3) : a consigner, ne bloque pas ; le segment W3 -> pooler reste chiffre et obligatoire")
            except psycopg.Error as e:
                info("segment Session pooler -> PostgreSQL : lecture de pg_stat_ssl impossible (" + type(e).__name__ + ")")

            # --- marqueur EOS Recette ---
            m = controle("projet = EOS Recette (marqueur)", lambda: un("select count(*) from public.nils_environnement_recette"),
                         lambda r: r == 1, lambda r: f"marqueur={r}")
            if m is None:
                info("marqueur illisible : SECURITY fournit un GRANT SELECT minimal sur public.nils_environnement_recette pour mnemo_nuit (fichier SQL joint) ; sans lui ce controle reste en echec")

            sup = controle("aucun privilege d'administration", lambda: un("select rolsuper or rolcreaterole or rolcreatedb or rolbypassrls from pg_roles where rolname = session_user"), lambda r: r is False)
            for vue in ("mnemo_v_tours", "mnemo_v_carnets"):
                controle(f"lecture {vue}", lambda vue=vue: un("select has_table_privilege(session_user, %s, 'SELECT')", (f"public.{vue}",)))
            ecr = controle("aucune ecriture directe sur aucune table", lambda: un("""select string_agg(c.relname, ',') from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
                and (has_table_privilege(session_user, c.oid, 'INSERT') or has_table_privilege(session_user, c.oid, 'UPDATE') or has_table_privilege(session_user, c.oid, 'DELETE'))"""),
                lambda r: r is None, lambda r: r or "")
            controle("fonction generique d'ordre NON accessible", lambda: not un("select has_function_privilege(session_user, 'public.nils_ordre_appliquer(text,text,text,text,text,bigint,integer,text,text)', 'EXECUTE')"))
            controle("ordre mnemo : appel direct NON accessible (seulement via carnet_consolider)", lambda: not un("select has_function_privilege(session_user, 'public.nils_ordre_appliquer_mnemo(text,text,text,bigint,text)', 'EXECUTE')"))

            # --- R2 v3.4 rev. B : signatures exactes (CORE, fichiers 30 et 33). Etat attendu donne en argument : avant | apres ---
            ANCIENNES = ["public.carnet_consolider(text,text,text,bigint,text,text,text,integer,jsonb)",
                         "public.carnet_oublier_ligne(text,text,text,text,text,jsonb,integer)"]
            NOUVELLES = ["public.carnet_consolider(text,text,text,bigint,text,text,text,integer,jsonb,jsonb)",
                         "public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)",
                         "public.nils_ordre_ligne_verifier(text,text,text,bigint)",
                         "public.nils_empreinte_ligne(text)"]

            def existe(sig):
                return un("select to_regprocedure(%s) is not null", (sig,))

            def peut(sig):
                return un("select has_function_privilege(session_user, %s::regprocedure, 'EXECUTE')", (sig,))

            if ETAT == "avant":
                for sig in ANCIENNES:
                    controle("avant GO : " + sig.split("(")[0] + " ancienne signature : EXECUTE accorde", lambda sig=sig: existe(sig) and peut(sig))
                for sig in NOUVELLES:
                    controle("avant GO : " + sig + " : absente (R2 v3.4 non appliquee)", lambda sig=sig: not existe(sig))
            else:
                for sig in NOUVELLES:
                    controle("apres GO : " + sig + " : presente, EXECUTE accorde", lambda sig=sig: existe(sig) and peut(sig))
                for sig in ANCIENNES:
                    controle("apres GO : " + sig + " : EXECUTE refuse (fichier 33)", lambda sig=sig: (not existe(sig)) or (not peut(sig)))
                controle("objectif_declarer : EXECUTE refuse (engagements = CORE/NPE seulement)", lambda: not un("select has_function_privilege(session_user, 'public.objectif_declarer(text,text,text,jsonb)'::regprocedure, 'EXECUTE')"))
                controle("nils_tour_qualifier : EXECUTE refuse (qualification = CORE seulement)", lambda: not un("select has_function_privilege(session_user, 'public.nils_tour_qualifier(text,bigint,text,text,text,text,text)'::regprocedure, 'EXECUTE')"))
                for t in ("carnet_journal", "carnet_oublis", "carnet_a_confirmer", "carnet_joueur"):
                    controle(f"{t} : SELECT accorde", lambda t=t: un("select has_table_privilege(session_user, %s, 'SELECT')", (f"public.{t}",)))
                for t in ("carnet_a_confirmer", "carnet_oublis", "carnet_journal", "carnet_joueur", "carnet_engagement_cles"):
                    controle(f"{t} : INSERT/UPDATE/DELETE refuse", lambda t=t: not un("select has_table_privilege(session_user, %s, 'INSERT') or has_table_privilege(session_user, %s, 'UPDATE') or has_table_privilege(session_user, %s, 'DELETE')", (f"public.{t}",)*3))
            # --- C-9 (dossier E2C9) : liste EXACTE des surcharges d'oubli / d'engagement executables par mnemo_nuit ---
            NOMS_SENSIBLES = ("carnet_oublier", "carnet_oublier_ligne", "nils_ordre_ligne_oubli", "engagement_changer_statut", "objectif_declarer", "nils_tour_qualifier", "nils_ordre_appliquer", "nils_ordre_appliquer_mnemo")
            ATTENDU_APRES = {"public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)"}
            def executables():
                lignes = c.execute("select p.oid::regprocedure::text from pg_proc p where p.pronamespace='public'::regnamespace and p.proname = any(%s) and has_function_privilege(session_user, p.oid, 'EXECUTE')", (list(NOMS_SENSIBLES),)).fetchall()
                return {"public." + r[0] if not r[0].startswith("public.") else r[0] for r in lignes}
            ex = controle("C-9 : liste des surcharges d'oubli/engagement executables par mnemo_nuit", executables, lambda r: True)
            if ex is not None:
                CARNET_OUBLIER = "carnet_oublier(text,text,text[],bigint)"
                ex_norm = {e.replace("public.", "") for e in ex}
                attendu = {e.replace("public.", "") for e in ATTENDU_APRES}
                if C9 == "avant":
                    ligne("C-9 avant retrait : seul carnet_oublier(4 arguments) depasse la liste attendue", ex_norm - attendu == {CARNET_OUBLIER}, "ecart constate : " + ", ".join(sorted(ex_norm - attendu)) if ex_norm - attendu != {CARNET_OUBLIER} else "")
                    if CARNET_OUBLIER in ex_norm: info("C-9 : carnet_oublier a 4 arguments est executable par mnemo_nuit : A RETIRER (proposition E2C9, sous ratification SECURITY et GO distinct)")
                else:
                    ligne("C-9 apres retrait : carnet_oublier (4 arguments) NON executable par mnemo_nuit", CARNET_OUBLIER not in ex_norm)
                    ligne("C-9 apres retrait : seule carnet_oublier_ligne a 9 arguments est executable parmi les fonctions d'oubli, d'engagement et d'ordre", ex_norm == attendu, "ecart : " + ", ".join(sorted(ex_norm ^ attendu)) if ex_norm != attendu else "")
            # --- Vue de consolidation sous le vrai login (lot 1 / lot 1 bis) : COMPTAGES SEULEMENT ---
            if VUE:
                def comptes():
                    return c.execute("""select count(*) total,
                        count(*) filter (where membre_id ~* '^synth-e1') e1,
                        count(*) filter (where membre_id ~* '^synth-mem-r2g') r2g,
                        count(*) filter (where membre_id ~* '^synth-mem-r2-') r2,
                        count(*) filter (where membre_id ~* '^synth-core') core,
                        count(*) filter (where membre_id ~* '^synth-e2-') e2,
                        count(*) filter (where membre_id !~* '^synth-') hors_synth,
                        count(*) filter (where id between 41 and 88 or id between 9000001 and 9000099 or id between 9100001 and 9100099) dans_plages_exclues,
                        md5(coalesce(string_agg(id::text, ',' order by id), '')) md5_ids
                        from public.mnemo_v_tours""").fetchone()
                r = controle("vue mnemo_v_tours lisible sous mnemo_nuit (comptages)", comptes, lambda r: r is not None)
                if r is not None:
                    tot, e1, r2g, r2, core, e2, hors, plages, md5_ids = r
                    info(f"vue : total={tot} ; SYNTH-E1={e1} ; SYNTH-MEM-R2G={r2g} ; SYNTH-MEM-R2={r2} ; SYNTH-CORE={core} ; SYNTH-E2={e2} ; non synthetiques={hors} ; dans les plages exclues={plages} ; md5 des ids={md5_ids}")
                    ligne("vue : aucun tour SYNTH-E1 visible (lot 1 applique)", e1 == 0, f"{e1} tour(s)")
                    if VUE == "lot1":
                        # Etat attendu apres le lot 1 (preuves CORE, ratification SECURITY du 27/11/2026) : 40 tours = 16 R2G + 16 R2 + 8 CORE, ids 41-56, 73-88, 9000001-9000008
                        ligne("vue (lot 1) : 40 tours, composition 16 R2G + 16 R2 + 8 CORE, aucun SYNTH-E2, aucun tour reel", (tot, r2g, r2, core, e2, hors) == (40, 16, 16, 8, 0, 0), f"total={tot}, R2G={r2g}, R2={r2}, CORE={core}, E2={e2}, reels={hors} (attendu 40, 16, 16, 8, 0, 0)")
                        ligne("vue (lot 1) : md5 des ids = 28b9f1eca875db86f8a3c26d876c6c7e (preuve exigee par SECURITY avant toute nuit E2)", md5_ids == MD5_LOT1, f"md5 mesure {md5_ids}")
                    if VUE == "lot1bis":
                        # Etat attendu apres le lot 1 bis : la vue passe de 40 a 0 tour de fixtures anciennes ; seuls des tours SYNTH-E2 (ou reels) peuvent subsister
                        ligne("vue (lot 1 bis) : aucun tour SYNTH-MEM-R2 / R2G / SYNTH-CORE visible (40 -> 0)", r2g == 0 and r2 == 0 and core == 0, f"R2G={r2g}, R2={r2}, CORE={core}")
                        ligne("vue (lot 1 bis) : aucun tour dans les plages exclues", plages == 0, f"{plages} tour(s)")
                        ligne("vue (lot 1 bis) : total = SYNTH-E2 + tours reels (0 tant que les fixtures E2 ne sont pas deposees)", tot == e2 + hors, f"total={tot}, SYNTH-E2={e2}, reels={hors}")
                    if hors: ligne("vue : aucun tour non synthetique visible (information, jamais attendu en recette)", False, f"{hors} tour(s)")
    except psycopg.Error as e:
        ligne("session", False, "erreur inattendue en cours de verification : " + type(e).__name__)
    finally:
        try:
            c.close()
        except Exception:
            pass
    print("\nRESULTAT : " + ("tout est conforme" if ok else "au moins un controle en echec : ne pas lancer de nuit, transmettre ce rapport a SECURITY"))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except KeyboardInterrupt:
        sys.exit("INTERROMPU")
    except Exception as e:
        print("ECHEC erreur inattendue du verificateur : " + type(e).__name__ + " : " + (str(e).strip().splitlines() or [""])[0][:140])
        print("RESULTAT : verification incomplete : ne pas lancer de nuit, transmettre ce rapport a SECURITY")
        sys.exit(3)
