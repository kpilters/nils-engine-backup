#!/usr/bin/env python3
"""qualification_integree_e2.py (pilote v2.4) -- MEMORY -- EOS RECETTE uniquement, comptes SYNTHETIQUES uniquement.
Extension MINIMALE du pilote v2.3 : meme moteur (mnemo_v0_2_3_candidat.py, inchange), memes invariants, memes preconditions R2G (dans le banc seulement).
Ce qui change : (P-1) attestation d'oubli par PAIRES EXACTES tour:empreinte ; (P-2) lecture de la qualification si le login le permet, signalee sinon ;
(P-3) preconditions par cas (--cas), empreintes exactes ; (P-4) compteur d'appels au modele observe ; (P-5) manifeste v2.4 REFERENCE_SHA256_E2.txt ;
(P-6) scenarios externalises (--scenario, fichier JSON liste au manifeste) ; (P-7) controle de nommage SYNTH-E2 ; (P-8) requete parametree, messages mis a jour ;
(P-9) jeux archives R2/R2G refuses hors banc (« jeu archive, preuves conservees »).
Rien n'est lance sans scenario explicite. Aucune installation, aucune nuit, aucun appel Cloud par la construction elle-meme.
Commandes (toutes sauf « empreinte » exigent --scenario <fichier.json liste au manifeste>) :
  python qualification_integree_e2.py etat --scenario scenario_E2a.json
  python qualification_integree_e2.py controle [K] --scenario S [--cas ID] [--core-confirme-S2] [--readmission-ratifiee]
  python qualification_integree_e2.py nuit K deterministe|gemma --scenario S [--cas ID] [--idempotence] [--cible A/F1] [--core-confirme-S2]
  python qualification_integree_e2.py carnet <compte A..D> <fiche F1|F2|F3|_compte> --scenario S
  python qualification_integree_e2.py oubli A F1 "<texte exact de la ligne lue dans le carnet>" N4 --scenario S --attestation <tour>:<empreinte>[,<tour>:<empreinte>]
  python qualification_integree_e2.py empreinte "Joue le lundi"            (calcul local, aucune base : empreinte a faire qualifier par CORE)
L'oubli ciblee passe par carnet_oublier_ligne (9 arguments) ; la qualification des tours est faite par CORE (role nils_core_qualification), jamais ici.
Mnemo n'appelle jamais carnet_oublier (4 arguments) : le pilote non plus (dossier C-9).
Aucune donnee reelle, aucun secret affiche."""
import hashlib, json, os, re, sys, time, unicodedata, uuid
from datetime import datetime, timezone

# --- Controle d'integrite AVANT tout import du candidat : tous les fichiers du dossier (.py, .pyd, .pth, .json) doivent correspondre au manifeste v2.4 (SHA-256 complet) ---
MANIFESTE = "REFERENCE_SHA256_E2.txt"


def _verifier_empreintes():
    ici = os.path.dirname(os.path.abspath(__file__)); man = os.path.join(ici, MANIFESTE)
    if not os.path.isfile(man): sys.exit(f"BLOQUANT : {MANIFESTE} absent du dossier d'installation : aucun lancement.")
    att = {}
    for l in open(man, encoding="ascii"):
        l = l.strip()
        if l and not l.startswith("#"):
            h, n = l.split(None, 1); att[n.strip()] = h.lower()
    ko = []
    for n, h in att.items():
        f = os.path.join(ici, n)
        if not os.path.isfile(f): ko.append(f"{n} : ABSENT"); continue
        if hashlib.sha256(open(f, "rb").read()).hexdigest() != h: ko.append(f"{n} : EMPREINTE DIVERGENTE")
    for n in sorted(os.listdir(ici)):
        if n.endswith((".py", ".pyd", ".pth", ".json")) and n not in att: ko.append(f"{n} : fichier NON REFERENCE")
    if ko: sys.exit("BLOQUANT : integrite non conforme, aucun lancement :\n  " + "\n  ".join(ko))
    return ici, att, hashlib.sha256(open(man, "rb").read()).hexdigest()


ICI, ATT, SHA_MANIFESTE = _verifier_empreintes()
import mnemo_v0_2_3_candidat as C

# --- Scenario (P-6) : tout ce qui etait ecrit en dur pour R2/R2G vient d'un fichier JSON liste au manifeste ---
SC = None
PREF = A = B_ = F1 = F2 = F3 = CPT = None
CIBLES, NOMS, OUBLIS_ATTENDUS, FICHES, TEXTE_READMIS = [], {}, [], {}, None
COMPTES, FICHES_ROLE, SESS_MODELE, SESS_MOTIF, TOURS_SC = {}, {}, "{PREF}-{NUIT}", "{PREF}-{NUIT}", {}
UUID_CANON = re.compile(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}")
EXCLUS_FICHE = re.compile(r"^(synth-fiche|fiche-core|synth-e1)", re.I)          # miroir de la vue mnemo_v_tours (lot 1)
EXCLUS_SESSION = re.compile(r"^(s-e1-|synth-e1-)", re.I)
PREFIXE_E2 = re.compile(r"SYNTH-E2(-[A-Za-z0-9]+)*")
PREFIXE_ARCHIVE = re.compile(r"SYNTH-MEM-R2G?")
EXCLUS_MEMBRE = re.compile(r"^synth-(e1|mem|core)", re.I)
# Contrat de nommage CORE (NOMMAGE_fixtures_SYNTH-E2, 27/11/2026) : comptes SYNTH-E2-<A..D>, fiches e2<lettre>10000-0000-4000-8000-0000000000NN, sessions s-e2-<lettre>-<fiche courte>
COMPTE_E2 = re.compile(r"SYNTH-E2-[A-D]")
FICHE_E2 = re.compile(r"e2([a-d])10000-0000-4000-8000-0000000000[0-9a-f]{2}")
SESSION_E2 = re.compile(r"s-e2-[a-d]-([0-9a-f]{2}|compte)(-s([2-9]|[1-9][0-9]+))?")      # MOTIF COMMUN CORE/MEMORY (R-M4, note CORE 28/11 : ^s-e2-[a-d]-([0-9a-f]{2}|compte)(-s([2-9]|[1-9][0-9]+))?$) : fiche courte a 2 chiffres hexadecimaux, j >= 2 (conversation, jamais une nuit)
MODELE_OK = re.compile(r"[A-Za-z0-9%{}-]+")
PLAGES_EXCLUES = ((41, 88), (9000001, 9000099), (9100001, 9100099))


def _comptes_de(sc):
    pref = sc.get("prefixe", "")
    return dict(sc.get("comptes") or {"A": pref + "-A", "B": pref + "-B"})


def _fiche_de(sc, role, cle):
    if cle == "_compte": return "_compte"
    return ((sc.get("fiches_par_role") or {}).get(role) or {}).get(cle) or (sc.get("fiches") or {}).get(cle)


def _session_de(sc, role, cle, nuit):
    mod = (sc.get("sessions") or {}).get("modele", "{PREF}-{NUIT}")
    return mod.replace("{PREF}", sc.get("prefixe", "")).replace("{NUIT}", nuit).replace("{nuit}", nuit.lower()).replace("{role}", role.lower()).replace("{fiche}", cle.lower().lstrip("_"))


def controler_nommage(sc):
    """P-7 : le nommage du scenario respecte la vue candidate (lot 1) ET le contrat de nommage CORE ; retourne la liste des violations (vide = conforme)."""
    v, pref = [], sc.get("prefixe", "")
    if not PREFIXE_E2.fullmatch(pref): v.append(f"prefixe « {pref} » : SYNTH-E2[-xxx] exige")
    if EXCLUS_MEMBRE.match(pref): v.append("prefixe d'un jeu exclu de la vue (SYNTH-E1 / MEM / CORE)")
    comptes = _comptes_de(sc)
    for role, m in comptes.items():
        if not COMPTE_E2.fullmatch(m): v.append(f"compte {role} « {m} » : contrat CORE SYNTH-E2-<A..D> exige")
        elif m[-1] != role: v.append(f"compte {role} « {m} » : la lettre du compte doit etre celle du role")
    for fk, f in (sc.get("fiches") or {}).items():
        if not (UUID_CANON.fullmatch(f) or f == "_compte"): v.append(f"fiche {fk} « {f} » : UUID canonique en minuscules ou _compte exige")
        if EXCLUS_FICHE.match(f): v.append(f"fiche {fk} « {f} » : correspond au motif d'exclusion de la vue")
    for role, d in (sc.get("fiches_par_role") or {}).items():
        for fk, f in d.items():
            mm = FICHE_E2.fullmatch(f) if f != "_compte" else None
            if f != "_compte" and not mm: v.append(f"fiche {role}/{fk} « {f} » : contrat CORE e2<lettre>10000-0000-4000-8000-0000000000NN (minuscules) exige")
            elif mm and mm.group(1) != role.lower(): v.append(f"fiche {role}/{fk} « {f} » : la lettre de la fiche doit etre celle du compte")
            if EXCLUS_FICHE.match(f): v.append(f"fiche {role}/{fk} « {f} » : correspond au motif d'exclusion de la vue")
    sess = sc.get("sessions")
    if not sess or "modele" not in sess: v.append("sessions : « modele » (contrat CORE s-e2-<lettre>-<fiche courte>) obligatoire en mode live")
    else:
        if not MODELE_OK.fullmatch(sess["modele"]): v.append(f"sessions.modele « {sess['modele']} » : caracteres non admis")
        if re.search(r"\{nuit\}", sess["modele"], re.I): v.append("sessions.modele : la nuit n'est PAS dans la session (une session conversationnelle peut durer plusieurs jours et plusieurs nuits ; la consolidation nocturne est reperee par les fenetres figees du scenario)")
        v.extend(_controler_fenetres(sc, comptes))
        for r, c in sc.get("cibles", []):
            f = _fiche_de(sc, r, c)
            if f is None: v.append(f"cible {r}/{c} : fiche non definie"); continue
            if f != "_compte":
                mm = FICHE_E2.fullmatch(f)
                if not mm or mm.group(1) != r.lower(): v.append(f"cible {r}/{c} : fiche « {f} » non conforme au contrat CORE (e2{r.lower()}10000-0000-4000-8000-0000000000NN)")
            if r not in comptes: v.append(f"cible {r}/{c} : compte {r} non declare dans « comptes »")
            se = _session_de(sc, r, c, "")
            if not SESSION_E2.fullmatch(se): v.append(f"session {se} : contrat CORE s-e2-<lettre>-<fiche courte> exige (minuscules, sans nuit)")
            elif se.split("-")[2] != r.lower(): v.append(f"session {se} : la lettre de la session doit etre celle du compte {r}")
            if EXCLUS_SESSION.match(se): v.append(f"session {se} : motif d'exclusion de la vue")
    return sorted(set(v))


def _controler_fenetres(sc, comptes):
    """Tours (etiquette -> compte, fiche, session exacte, rang dans la session) et fenetres de consolidation FIGEES par nuit (listes explicites d'etiquettes)."""
    v, tours, fen, nn = [], sc.get("tours"), sc.get("fenetres"), int(sc.get("nuits", 0))
    if not isinstance(tours, dict) or not tours: return ["tours : dictionnaire {etiquette: {role, fiche, session, rang}} obligatoire en mode live"]
    vus, sess_fiche = set(), {}
    for lab, t in tours.items():
        if not isinstance(t, dict) or not {"role", "fiche", "session", "rang"} <= set(t): v.append(f"tour {lab} : role, fiche, session, rang obligatoires"); continue
        r, fk, se, rg = t["role"], t["fiche"], t["session"], t["rang"]
        if r not in comptes: v.append(f"tour {lab} : compte {r} non declare"); continue
        if _fiche_de(sc, r, fk) is None: v.append(f"tour {lab} : fiche {r}/{fk} non definie"); continue
        court = "compte" if fk == "_compte" else fk.lower()
        mm = SESSION_E2.fullmatch(se) if isinstance(se, str) else None
        if not mm: v.append(f"tour {lab} : session « {se} » : contrat CORE s-e2-<lettre>-<fiche courte>[-s<j>] (j >= 2) exige"); continue
        if se.split("-")[2] != r.lower(): v.append(f"tour {lab} : la lettre de la session {se} doit etre celle du compte {r}")
        if mm.group(1) != court: v.append(f"tour {lab} : la session {se} est liee a la fiche « {mm.group(1)} » et non a {fk} (une session = une seule fiche)")
        if EXCLUS_SESSION.match(se): v.append(f"tour {lab} : session {se} : motif d'exclusion de la vue")
        if not (isinstance(rg, int) and not isinstance(rg, bool) and rg >= 1): v.append(f"tour {lab} : rang entier >= 1 exige"); continue
        if (se, rg) in vus: v.append(f"tour {lab} : (session {se}, rang {rg}) deja declare")
        vus.add((se, rg))
        if sess_fiche.setdefault(se, (r, fk)) != (r, fk): v.append(f"session {se} : liee a deux fiches ({sess_fiche[se]} et {(r, fk)})")
    if not isinstance(fen, dict) or set(fen) != {f"N{k}" for k in range(1, nn + 1)}: v.append(f"fenetres : exactement N1..N{nn} exigees (listes explicites d'etiquettes de tours)"); return v
    utilises = {}
    for nuit, labs in fen.items():
        if not isinstance(labs, list) or not labs: v.append(f"fenetres.{nuit} : liste non vide d'etiquettes exigee"); continue
        for lab in labs:
            if lab not in tours: v.append(f"fenetres.{nuit} : etiquette inconnue « {lab} »")
            elif lab in utilises: v.append(f"fenetres.{nuit} : etiquette « {lab} » deja dans {utilises[lab]} (fenetres disjointes)")
            else: utilises[lab] = nuit
    return v


def appliquer_scenario(sc, banc=False):
    """Charge le scenario dans les noms globaux du v2.3 (PREF, A, B_, F1..F3, CPT, CIBLES, NOMS, OUBLIS_ATTENDUS, FICHES, TEXTE_READMIS)."""
    global SC, PREF, A, B_, F1, F2, F3, CPT, CIBLES, NOMS, OUBLIS_ATTENDUS, FICHES, TEXTE_READMIS, COMPTES, FICHES_ROLE, SESS_MODELE, SESS_MOTIF, TOURS_SC
    oblig = ("scenario_id", "statut", "mode", "prefixe", "fiches", "cibles", "nuits", "modeles_autorises", "profil_preconditions")
    manque = [k for k in oblig if k not in sc]
    if manque: sys.exit(f"REFUS : scenario incomplet, champs manquants : {manque}. Rien n'est lance.")
    if not re.fullmatch(r"SYNTH-[A-Za-z0-9-]+", sc["prefixe"]): sys.exit("prefixe refuse : comptes synthetiques SYNTH- uniquement")
    if sc["mode"] == "live":
        if sc["statut"] != "pret": sys.exit(f"REFUS : scenario {sc['scenario_id']} au statut « {sc['statut']} » (attendu : pret). Rien n'est lance.")
        if "A_FOURNIR" in json.dumps(sc): sys.exit("REFUS : scenario contenant des valeurs « A_FOURNIR_PAR_CORE » : nommage des fixtures non ferme. Rien n'est lance.")
        v = controler_nommage(sc)
        if v: sys.exit("REFUS : nommage non conforme a la vue mnemo_v_tours (lot 1) : " + " ; ".join(v) + ". Rien n'est lance.")
    elif sc["mode"] == "banc_seulement":
        if not PREFIXE_ARCHIVE.fullmatch(sc["prefixe"]): sys.exit("REFUS : un scenario banc_seulement ne vise que les jeux archives SYNTH-MEM-R2 / R2G.")
    else:
        sys.exit("REFUS : mode inconnu (live | banc_seulement).")
    SC, PREF = sc, sc["prefixe"]
    COMPTES = _comptes_de(sc); FICHES_ROLE = dict(sc.get("fiches_par_role") or {})
    TOURS_SC = dict(sc.get("tours") or {})
    SESS_MODELE = (sc.get("sessions") or {}).get("modele", "{PREF}-{NUIT}"); SESS_MOTIF = (sc.get("sessions") or {}).get("motif_nuit", "{PREF}-{NUIT}")
    A, B_ = COMPTES.get("A"), COMPTES.get("B")
    FICHES = dict(sc["fiches"]); FICHES["_compte"] = C.COMPTE
    F1, F2, F3, CPT = FICHES.get("F1"), FICHES.get("F2"), FICHES.get("F3"), C.COMPTE
    CIBLES = [(COMPTES[r], fiche_de(r, f)) for r, f in sc["cibles"]]
    NOMS = {(COMPTES[r], fiche_de(r, f)): f"{r}/{f}" for r, f in sc["cibles"]}
    OUBLIS_ATTENDUS = [tuple(x) for x in sc.get("oublis_attendus", [])]
    TEXTE_READMIS = sc.get("texte_readmis")


def fiche_de(role, cle):
    """Fiche d'un role : fiches_par_role[role][cle] si defini, sinon fiches[cle] (jeux archives : memes fiches pour tous les comptes) ; _compte = niveau compte."""
    if cle == "_compte": return C.COMPTE
    return (FICHES_ROLE.get(role) or {}).get(cle) or FICHES[cle]


def session_de(role, cle, nuit=""):
    """Session d'un tour pour (compte, fiche, nuit). Defaut : <PREF>-<NUIT> (jeux archives) ; E2 : modele du scenario (contrat CORE)."""
    return SESS_MODELE.replace("{PREF}", PREF).replace("{NUIT}", nuit).replace("{nuit}", nuit.lower()).replace("{role}", role.lower()).replace("{fiche}", cle.lower().lstrip("_"))


HEX64 = re.compile(r"[0-9a-f]{64}")
GO_REF = re.compile(r"GO_E2_(20[0-9]{2})(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])_[0-9]{2}")


def exiger_fenetre(opt_sha):
    """R-M1 : pour `nuit` et `oubli` (scenario E2), --fenetre-sha256 (64 hex minuscules) est OBLIGATOIRE ; controle AVANT toute connexion et toute ecriture."""
    if not session_sans_nuit(): return None
    if opt_sha is None: sys.exit("REFUS : --fenetre-sha256 <empreinte communiquee par CORE> obligatoire (nuit et oubli) : sans elle un tour supplementaire dans une session pourrait decaler un rang et designer un autre tour. Aucune connexion, aucune ecriture, aucun appel modele.")
    if not HEX64.fullmatch(opt_sha): sys.exit("REFUS : --fenetre-sha256 invalide (64 caracteres hexadecimaux en minuscules exiges). Aucune connexion, aucune ecriture, aucun appel modele.")
    return opt_sha


def verifier_fenetre(base, k, opt_sha, obligatoire=False):
    """E2 : affiche l'empreinte des fenetres figees N1..Nk et refuse si elle differe de celle communiquee (--fenetre-sha256). obligatoire (nuit, oubli) : l'absence est un refus."""
    if not session_sans_nuit() or k is None: return None
    if obligatoire and not opt_sha: sys.exit("REFUS : --fenetre-sha256 obligatoire. Aucune ecriture, aucun appel modele.")
    h = base.empreinte_fenetre(k)
    print(f"fenetre figee N1..N{k} : {sum(len(v) for n, v in base.fenetres_figees().items() if int(n[1:]) <= k)} tour(s) autorise(s) (id + compte/fiche/session), SHA-256 {h}")
    if opt_sha and opt_sha.lower() != h: sys.exit(f"BLOQUANT : l'empreinte de la fenetre figee ({h}) differe de celle communiquee ({opt_sha.lower()}) : aucune nuit lancee ; coordonner avec CORE et SECURITY.")
    return h


def precondition_ordre(base, k, cible=None):
    """R-M2 : une nuit k > 1 ne se lance que si, pour chaque carnet vise, le curseur couvre le dernier tour de ce carnet dans les fenetres des nuits precedentes
    (ou si ce carnet n'a aucun tour dans ces fenetres). Sinon la nuit k consoliderait aussi des tours de nuits anterieures (curseur a 0 ou en retard). Liste de (libelle, ok, detail)."""
    if not session_sans_nuit() or k is None or k <= 1: return []
    out = []
    for (m, f), nom in NOMS.items():
        if cible is not None and nom != cible: continue
        av = base.ids_avant(m, f, k)
        if not av: out.append((f"ordre des nuits : {nom} : aucun tour dans les fenetres N1..N{k - 1}", True, "")); continue
        c = base.carnet(m, f); cur = (c or {"curseur": 0})["curseur"]
        out.append((f"ordre des nuits : {nom} : curseur {cur} >= dernier tour des fenetres anterieures ({av[-1]})", cur >= av[-1], f"nuit {k} lancee avant la consolidation des nuits precedentes (curseur {cur} < {av[-1]}) : lancer d'abord N{k - 1}"))
    return out


def sess_ou_none(role, cle, nuit):
    """E2 (session sans nuit) : None = « tout tour du compte et de la fiche dans la fenetre de la nuit » ; jeux archives : la session portant la nuit."""
    return None if session_sans_nuit() else session_de(role, cle, nuit)


def session_sans_nuit():
    """Vrai si la session ne porte pas la nuit (contrat E2) : la nuit est alors reperee par une fenetre de tours figee (scenario.fenetres)."""
    return not re.search(r"\{nuit\}", SESS_MODELE, re.I)


def charger_scenario(nom):
    if os.path.basename(nom) != nom or not nom.endswith(".json"): sys.exit("REFUS : --scenario attend un nom de fichier .json du dossier d'installation. Rien n'est lance.")
    if nom not in ATT: sys.exit(f"REFUS : scenario {nom} absent du manifeste {MANIFESTE}. Rien n'est lance.")
    try: return json.loads(open(os.path.join(ICI, nom), encoding="utf-8").read())
    except ValueError: sys.exit(f"REFUS : scenario {nom} illisible. Rien n'est lance.")


NATURE_DE = {"a_savoir": "contrainte", "jeu": "observation", "conseil_en_cours": "conseil", "conseil_garde": "conseil"}


def regles(texte):
    t = texte.strip()
    if re.match(r"^(oublie|merci)", t, re.I): return None
    m = re.search(r"passer sous (\d+)", t, re.I)
    if m: return ("objectif:index", "a_savoir", "objectif", f"Veut passer sous {m.group(1)} d'index d'ici l'été", "objectif")
    if re.search(r"repousse mon objectif", t, re.I): return ("objectif:index", "a_savoir", "objectif", "Objectif d'index repoussé à l'automne", "decision")
    m = re.search(r"je joue le (lundi|mardi|samedi|dimanche)( matin)?", t, re.I)
    if m:
        jour = m.group(1).lower()
        if re.search(r"en fait", t, re.I):                       # correction : « en fait je joue le dimanche, pas le samedi »
            m2 = re.search(r"en fait je joue le (\w+)", t, re.I); jour = m2.group(1).lower()
        return ("contrainte:jours_de_jeu", "a_savoir", "general", f"Joue le {jour}{m.group(2) or ''}", "contrainte")
    m = re.search(r"point faible est (.+?)\.?$", t, re.I)
    if m: return ("observation:point_faible", "jeu", "petit_jeu", f"Point faible : {m.group(1)}", "observation")
    m = re.search(r"pr[ée]pare une comp[ée]tition par [ée]quipes en octobre", t, re.I)
    if m: return ("objectif:competition", "a_savoir", "strategie", "Prépare une compétition par équipes en octobre", "objectif")
    m = re.search(r"pr[ée]f[èe]re (.+?)\.?$", t, re.I)
    if m: return ("preference:" + re.sub(r"\W+", "_", m.group(1).lower())[:24], "a_savoir", "general", f"Préfère {m.group(1)}", "preference")
    return None


def modele_deterministe(entree):
    sortie = {l["cle"]: {**{k: l[k] for k in ("cle", "rubrique", "secteur", "texte", "source", "source_ids")}, "nature": NATURE_DE.get(l["rubrique"], "contrainte")} for l in entree["carnet_existant"]}
    for e in entree["echanges"]:
        if e["role"] != "declare": continue
        r = regles(e["texte"])
        if r:
            cle, rub, sec, texte, nat = r
            sortie[cle] = {"cle": cle, "rubrique": rub, "secteur": sec, "texte": texte, "source": "déclaré", "source_ids": [e["id"]], "nature": nat}
    return list(sortie.values())


class BaseNuit(C.BasePsycopg):
    """Meme base que le candidat ; seule la LECTURE des tours est plafonnee a la nuit k (dispositif de test)."""
    cap = None

    def __init__(self):
        if SC is None: sys.exit("REFUS : aucun scenario charge. Rien n'est lance.")
        if SC["mode"] != "live": sys.exit(f"REFUS : jeu archive ({SC['scenario_id']}), preuves conservees, plus rejoue en base (decision de Kris du 27/11/2026). Aucune connexion ouverte.")
        super().__init__()

    def tours(self, membre, fiche, curseur):
        with self._psy.connect(self.lec) as c:
            cols = ("id", "cree_le", "message", "reponse", "statut", "session_id")
            sql, par = "select id, cree_le, message, reponse, statut, session_id from public.mnemo_v_tours where membre_id=%s and fiche_id=%s and id > %s and id <= %s", [membre, fiche, curseur, self.cap]
            if session_sans_nuit():          # perimetre autorise : seuls les tours des fenetres figees sont lisibles (tout autre tour, meme plus ancien que le plafond, est exclu)
                aut = self.autorises()
                if not aut: return []
                sql += " and id in (" + ",".join(["%s"] * len(aut)) + ")"; par += aut
            return [dict(zip(cols, r)) for r in c.execute(sql + " order by id", par).fetchall()]

    nuits_caps = None
    _fen = None

    def fenetres_figees(self):
        """E2 : resout les etiquettes du scenario en id de tours (session EXACTE, rang dans l'ordre des id) et FIGE la fenetre de chaque nuit.
        Une nuit n'est visible que si tous ses tours le sont ; les fenetres doivent etre ordonnees (tous les id de la nuit k > plafond k-1) : sinon arret.
        {'N1': [id, ...], ...} (listes triees)."""
        if self._fen is not None: return self._fen
        ids = {}
        with self._psy.connect(self.lec) as c:
            for lab, t in SC["tours"].items():
                cle = (COMPTES[t["role"]], fiche_de(t["role"], t["fiche"]), t["session"])
                if cle not in ids: ids[cle] = [r[0] for r in c.execute("select id from public.mnemo_v_tours where membre_id=%s and fiche_id=%s and session_id=%s order by id", cle).fetchall()]
        fen, prec, self._ctx = {}, 0, {}
        for n in range(1, int(SC["nuits"]) + 1):
            res = []
            for lab in SC["fenetres"][f"N{n}"]:
                t = SC["tours"][lab]; l = ids[(COMPTES[t["role"]], fiche_de(t["role"], t["fiche"]), t["session"])]
                if len(l) < t["rang"]: res = None; break
                res.append(l[t["rang"] - 1]); self._ctx[l[t["rang"] - 1]] = (COMPTES[t["role"]], fiche_de(t["role"], t["fiche"]), t["session"])
            if res is None: break
            res = sorted(res)
            if len(set(res)) != len(res): sys.exit(f"BLOQUANT : fenetre N{n} : deux etiquettes designent le meme tour")
            if res[0] <= prec: sys.exit(f"BLOQUANT : fenetres non ordonnees : un tour de N{n} (id {res[0]}) n'est pas posterieur au plafond de la nuit precedente ({prec}) : le curseur le perdrait. Aucune nuit lancee ; coordonner avec CORE (ordre d'insertion).")
            fen[f"N{n}"] = res; prec = res[-1]
        self._fen = fen
        return fen

    def empreinte_fenetre(self, k):
        """SHA-256 des fenetres figees N1..Nk : pour chaque tour, son id ET son contexte exact (compte, fiche, session) dans l'ordre des id ;
        a faire correspondre a celui communique par CORE / SECURITY (--fenetre-sha256, OBLIGATOIRE pour nuit et oubli, R-M1)."""
        fen = self.fenetres_figees()
        return hashlib.sha256("|".join(f"N{i}:" + ",".join("%d=%s/%s/%s" % ((x,) + tuple(self._ctx[x])) for x in fen.get(f"N{i}", [])) for i in range(1, k + 1)).encode()).hexdigest()

    def ids_avant(self, membre, fiche, k):
        """Ids des tours de ce carnet (compte, fiche) dans les fenetres des nuits < k (R-M2 : ordre des nuits). Aucune lecture en base : fenetres deja resolues."""
        fen = self.fenetres_figees()
        return sorted(x for i in range(1, k) for x in fen.get(f"N{i}", []) if self._ctx[x][:2] == (membre, fiche))

    def tours_nuits(self):
        """{ 'N1': plafond de lecture de la nuit, ... } ; les nuits sans fenetre complete visible sont absentes.
        Session SANS nuit (E2) : plafond de la nuit k = plus grand id de sa fenetre figee (scenario.fenetres), SANS dependre de l'activite d'un joueur particulier.
        Ancien modele (nuit dans la session, jeux archives) : une requete parametree par nuit."""
        out = {}
        if session_sans_nuit():
            out = {n: ids[-1] for n, ids in self.fenetres_figees().items()}
        else:
            with self._psy.connect(self.lec) as c:
                for n in range(1, int(SC["nuits"]) + 1):
                    r = c.execute("select max(id) from public.mnemo_v_tours where session_id like %s", (SESS_MOTIF.replace("{PREF}", PREF).replace("{NUIT}", f"N{n}").replace("{nuit}", f"n{n}"),)).fetchone()[0]
                    if r is not None: out[f"N{n}"] = r
        self.nuits_caps = out
        return out

    def autorises(self):
        """Tours SYNTH-E2 autorises jusqu'au plafond courant (union des fenetres des nuits <= cap) ; tout autre tour est exclu de la lecture."""
        return sorted(i for ids in self.fenetres_figees().values() for i in ids if self.cap is None or i <= self.cap)

    def tour_de(self, membre, fiche, session, nuit=None):
        """Dernier tour. Legacy : de la session donnee. E2 (nuit donnee) : dernier tour de la FENETRE de cette nuit pour (compte, fiche), toute session si session=None."""
        with self._psy.connect(self.lec) as c:
            if nuit is not None and session_sans_nuit():
                ids = self.fenetres_figees().get(f"N{int(str(nuit).lstrip('Nn'))}")
                if not ids: return None
                q, a = "select max(id) from public.mnemo_v_tours where membre_id=%s and fiche_id=%s and id in (" + ",".join(["%s"] * len(ids)) + ")", [membre, fiche] + list(ids)
                if session is not None: q += " and session_id=%s"; a.append(session)
                return c.execute(q, a).fetchone()[0]
            return c.execute("select max(id) from public.mnemo_v_tours where membre_id=%s and fiche_id=%s and session_id=%s", (membre, fiche, session)).fetchone()[0]

    def session_du_tour(self, tid):
        with self._psy.connect(self.lec) as c:
            r = c.execute("select session_id from public.mnemo_v_tours where id=%s", (tid,)).fetchone()
        return None if r is None else r[0]

    def carnet(self, membre, fiche):
        with self._psy.connect(self.lec) as c:
            r = c.execute("select version, curseur_lecture, bloc_chat, lignes from public.carnet_joueur where membre_id=%s and fiche_id=%s", (membre, fiche)).fetchone()
        return None if r is None else {"version": r[0], "curseur": r[1], "bloc": r[2] or "", "lignes": r[3] or []}

    def compte_attentes(self, membre, fiche):
        return len(self.attentes(membre, fiche))

    def oublier_ligne(self, membre, fiche, texte, session, tour_id):
        etat = self.etat(membre, fiche)
        with self._psy.connect(self.ecr) as c:
            r = c.execute("select public.carnet_oublier_ligne(%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s)", (membre, fiche, C.empreinte("- " + texte), session, tour_id, "", "", "[]", etat["version"])).fetchone()[0]
            c.commit()
        return r

    def qualification_lisible(self, membre, tour_id, empreinte):
        """P-2 : True/False si la qualification est lisible sous ce login (R2-12), None sinon (illisible : l'attestation seule fait foi)."""
        try:
            with self._psy.connect(self.lec) as c:
                return c.execute("select count(*) from public.nils_tour_qualification where tour_id=%s and empreinte=%s and membre_id=%s and qualification='demande_oubli'", (tour_id, empreinte, membre)).fetchone()[0] >= 1
        except self._psy.errors.InsufficientPrivilege:
            return None


def modele_gemma():
    return C.modele_ollama("gemma4:31b:defaut", True)


def invariants(base, avant):
    """Controles generiques apres chaque nuit : curseur jamais en recul, aucune ligne oubliee dans le carnet, attentes <= 20."""
    ko = []
    for (m, f), nom in NOMS.items():
        c = base.carnet(m, f)
        if c is None: continue
        if nom in avant and c["curseur"] < avant[nom]: ko.append(f"{nom} : curseur en recul")
        oubliees = base.etat(m, f)["empreintes_oubliees"]
        if any(C.empreinte("- " + l["texte"]) in oubliees for l in c["lignes"]): ko.append(f"{nom} : ligne oubliee presente dans le carnet")
        if base.compte_attentes(m, f) > C.PLAFOND_ATTENTES: ko.append(f"{nom} : plus de {C.PLAFOND_ATTENTES} attentes")
    return ko


def norm(t):
    return "".join(ch for ch in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(ch) != "Mn")


def est_demande_oubli(message, texte):
    """Vrai si le message demande d'oublier CETTE information : mot « oubli* » + les mots significatifs (>= 5 lettres) du texte oublie."""
    m = norm(message or "")
    return bool(re.search(r"\boubli", m)) and all(w in m for w in re.findall(r"[a-z]{5,}", norm(texte)))


def lire_engagements(base, membre, fiche):
    with base._psy.connect(base.lec) as c:
        r = c.execute("select engagements from public.carnet_joueur where membre_id=%s and fiche_id=%s", (membre, fiche)).fetchone()
    return [] if r is None or r[0] is None else r[0]


def lire_message(base, tour_id):
    with base._psy.connect(base.lec) as c:
        r = c.execute("select message from public.mnemo_v_tours where id=%s", (tour_id,)).fetchone()
    return None if r is None else r[0]


def preconditions_nuit7(base, readmission_ok):
    """Etat post-readmission ratifie par SECURITY (lecture seule, login mnemo_nuit). Les elements que ce login ne peut pas lire (qualification Q3, ratification) reposent sur l'attestation explicite --readmission-ratifiee."""
    p = []
    n1 = len(base.etat(A, F1)["empreintes_oubliees"])
    p.append(("nuit 7 : oubli F1 toujours actif", n1 >= 1, f"{n1} empreinte(s) oubliee(s) sur A/F1 : l'oubli du dimanche doit rester actif ; ne rien lancer, prevenir CORE et SECURITY"))
    n3 = len(base.etat(A, F3)["empreintes_oubliees"])
    p.append(("nuit 7 : oubli F3 leve (readmission du lundi)", n3 == 0, f"{n3} empreinte(s) oubliee(s) sur A/F3 : la readmission n'a pas abouti ; ne rien lancer, prevenir CORE et SECURITY"))
    c = base.carnet(A, F3); tid = base.tour_de(A, F3, session_de("A", "F3", "N6"), "N6"); src = f"t{tid}j" if tid is not None else None
    lignes = [] if c is None else [l for l in c["lignes"] if l.get("texte") == TEXTE_READMIS]
    ok_l = c is not None and c["version"] == 5 and len(c["lignes"]) == 1 and len(lignes) == 1 and src is not None and [str(x) for x in (lignes[0].get("source_ids") or [])] == [src]
    p.append((f"nuit 7 : A/F3 en v5 avec « {TEXTE_READMIS} », source exclusive {src}", ok_l, "A/F3 n'est pas dans l'etat ratifie (version 5, une seule ligne, source exclusive du tour N6) ; ne rien lancer"))
    na = {nom: base.compte_attentes(m, f) for (m, f), nom in NOMS.items()}
    p.append(("nuit 7 : aucune attente sur les cinq carnets R2G", not any(na.values()), f"attentes restantes : {({k: v for k, v in na.items() if v})} : ne rien lancer, prevenir CORE et SECURITY"))
    p.append(("nuit 7 : readmission Q3 authentifiee par CORE et ratifiee par SECURITY (--readmission-ratifiee)", readmission_ok, "ajouter --readmission-ratifiee UNIQUEMENT sur attestation ecrite existante de CORE (Q3) et de SECURITY (ratification de la readmission) ; non verifiable sous mnemo_nuit"))
    return p


def controle_cas(base, ch):
    """P-3 : un controle d'un cas, par empreintes EXACTES. Retourne (libelle, ok, detail)."""
    t = ch["type"]; rl = ch.get("role", "A"); fk = ch.get("fiche", "_compte"); role = COMPTES.get(rl, A); fiche = fiche_de(rl, fk) if (fk in FICHES or fk in (FICHES_ROLE.get(rl) or {})) else CPT
    nom = f"{ch.get('role', 'A')}/{ch.get('fiche', '_compte')}"
    if t == "carnet_version_min":
        c = base.carnet(role, fiche)
        return (f"{nom} : carnet present, version >= {ch['version_min']}", bool(c and c["version"] >= ch["version_min"]), f"{nom} : carnet absent ou version insuffisante")
    if t == "lignes_exactes":
        c = base.carnet(role, fiche); got = sorted(C.empreinte("- " + l["texte"]) for l in (c["lignes"] if c else []))
        return (f"{nom} : lignes = ensemble exact d'empreintes attendu ({len(ch['empreintes'])})", got == sorted(ch["empreintes"]), f"{nom} : {len(got)} ligne(s), ensemble different de l'attendu")
    if t == "oublis_exacts":
        got = sorted(base.etat(role, fiche)["empreintes_oubliees"])
        return (f"{nom} : oublis = ensemble exact d'empreintes attendu ({len(ch['empreintes'])})", got == sorted(ch["empreintes"]), f"{nom} : {len(got)} oubli(s), ensemble different de l'attendu")
    if t == "aucune_attente":
        n = base.compte_attentes(role, fiche)
        return (f"{nom} : aucune attente", n == 0, f"{nom} : {n} attente(s)")
    if t == "engagement_statut":
        e = [x for x in lire_engagements(base, role, fiche) if x.get("cle") == ch["cle"]]
        return (f"{nom} : engagement {ch['cle']} au statut {ch['statut']}", bool(e) and e[0].get("statut") == ch["statut"], f"{nom} : engagement {ch['cle']} absent ou autre statut")
    if t == "engagement_absent":
        e = [x for x in lire_engagements(base, role, fiche) if x.get("cle") == ch["cle"]]
        return (f"{nom} : engagement {ch['cle']} absent", not e, f"{nom} : engagement {ch['cle']} present")
    if t == "tour_demande_oubli":
        tid = base.tour_de(role, fiche, sess_ou_none(rl, fk, ch["nuit"]), ch["nuit"]); msg = None if tid is None else lire_message(base, tid)
        return (f"{nom} : tour source authentique ({ch['nuit']}, tour {tid})", est_demande_oubli(msg, ch["texte"]), f"le tour {tid} n'est pas une demande d'oubli de la ligne attendue")
    if t == "tour_present":
        tid = base.tour_de(role, fiche, sess_ou_none(rl, fk, ch["nuit"]), ch["nuit"])
        return (f"{nom} : tour de la nuit {ch['nuit']} present", tid is not None, f"aucun tour de la nuit {ch['nuit']} pour {nom}")
    return (f"controle de type inconnu « {t} »", False, "scenario invalide")


def preconditions_cas(base, k, cas_id):
    """P-3 : preconditions du cas (scenario CAS). Liste de (libelle, ok, detail)."""
    cas = (SC.get("cas") or {}).get(cas_id)
    if cas is None: return [(f"cas « {cas_id} » defini dans le scenario", False, f"cas inconnu : {sorted((SC.get('cas') or {}))}")]
    p = [(f"cas {cas_id} : nuit {k} conforme au scenario ({cas['nuit']})", k == cas["nuit"], f"le cas {cas_id} se joue a la nuit {cas['nuit']}")]
    return p + [controle_cas(base, ch) for ch in cas["controles"]]


def preconditions(base, k, replay_ok, readmission_ok=False, cas_id=None, cible=None):
    """Liste de (libelle, ok, detail). Tout BLOQUANT interdit la nuit. Lecture seule, login mnemo_nuit. Profil R2G (banc) ou CAS (E2)."""
    if SC["profil_preconditions"] == "CAS":
        if cas_id is None: return [("--cas obligatoire pour ce scenario", False, "ajouter --cas <ID> (cas defini dans le scenario)")] 
        return precondition_ordre(base, k, cible) + preconditions_cas(base, k, cas_id) + _rejeu(base, k, replay_ok)
    return _preconditions_r2g(base, k, replay_ok, readmission_ok) + _rejeu(base, k, replay_ok)


def _preconditions_r2g(base, k, replay_ok, readmission_ok=False):
    """Profil R2G du v2.3, inchange (banc de non-regression seulement)."""
    p = []
    c = base.carnet(A, F1)
    eng = lire_engagements(base, A, F1)
    p.append(("S0 : carnet A/F1 present, version >= 2, engagement obj1 declare (CORE)", bool(c and c["version"] >= 2 and any(e.get("cle") == "obj1" for e in eng)), "S0 a faire par CORE (objectif_declarer)"))
    for fk, ns, texte in OUBLIS_ATTENDUS:
        tid = base.tour_de(A, FICHES[fk], session_de("A", fk, ns), ns)
        msg = None if tid is None else lire_message(base, tid)
        p.append((f"oubli {fk} « {texte} » : tour source authentique ({ns}, tour {tid})", est_demande_oubli(msg, texte), f"le tour {tid} dit : « {msg} » : ce n'est pas une demande d'oubli ; corriger le jeu (sur GO) avant toute ecriture"))
    if k is not None and k >= 4:
        o = [e for e in eng if e.get("cle") == "obj1"]
        p.append(("S1 : obj1 de A/F1 au statut « reporte » avant la nuit 4 (CORE)", bool(o) and o[0].get("statut") == "reporte", "S1 a faire par CORE avant la nuit 4 (engagement_changer_statut)"))
        for fk, ns, texte in OUBLIS_ATTENDUS:
            if k == 7 and fk == "F3": continue      # nuit 7 : l'oubli F3 est legitimement leve par la readmission ; verifie par preconditions_nuit7
            n = len(base.etat(A, FICHES[fk])["empreintes_oubliees"])
            p.append((f"oubli {fk} enregistre (au moins une empreinte oubliee ; le texte exact de la ligne est celui lu dans le carnet)", n >= 1, "passer la commande oubli (apres Q1/Q2 de CORE) avec le texte EXACT de la ligne lue dans le carnet"))
    if k == 7: p.extend(preconditions_nuit7(base, readmission_ok))
    return p


def _rejeu(base, k, replay_ok):
    """Rejeu avec attente : attestation CORE (commune aux deux profils)."""
    p = []
    if k is not None and base.cap is not None:
        for (m, f), nom in NOMS.items():
            cx = base.carnet(m, f); att = base.compte_attentes(m, f)
            if cx and cx["curseur"] >= base.cap and att >= 1:
                p.append((f"rejeu : {att} attente(s) sur {nom} -> attestation CORE de la qualification de declaration (--core-confirme-S2)", replay_ok, "CORE doit d'abord avoir qualifie la declaration (Q3/Q4) ; ajouter --core-confirme-S2 UNIQUEMENT sur confirmation ecrite de CORE"))
    return p


def afficher(p):
    ko = 0
    for lib, ok, det in p:
        print(("PASS      " if ok else "BLOQUANT  ") + lib + ("" if ok else "\n           -> " + det)); ko += 0 if ok else 1
    return ko


OPTIONS = {"etat": {"--scenario": 1}, "carnet": {"--scenario": 1}, "empreinte": {}, "controle": {"--scenario": 1, "--cas": 1, "--fenetre-sha256": 1, "--core-confirme-S2": 0, "--readmission-ratifiee": 0},
           "oubli": {"--scenario": 1, "--attestation": 1, "--fenetre-sha256": 1},
           "nuit": {"--scenario": 1, "--cas": 1, "--fenetre-sha256": 1, "--go-ref": 1, "--idempotence": 0, "--cible": 1, "--core-confirme-S2": 0, "--readmission-ratifiee": 0}}
NB_POS = {"etat": (0, 0), "carnet": (2, 2), "empreinte": (1, 1), "controle": (0, 1), "oubli": (4, 4), "nuit": (2, 2)}


def valider_arguments(a):
    """Refus explicite de toute option inconnue, de toute valeur manquante et de tout argument en trop. Retourne les arguments positionnels."""
    cmd, opts, pos, i = a[0], OPTIONS[a[0]], [], 1
    while i < len(a):
        t = a[i]
        if t.startswith("--"):
            if t not in opts: sys.exit(f"REFUS : option inconnue « {t} » pour « {cmd} » (options admises : {', '.join(opts) or 'aucune'}). Rien n'est lance.")
            if opts[t] and (i + 1 >= len(a) or a[i + 1].startswith("--")): sys.exit(f"REFUS : l'option {t} attend une valeur. Rien n'est lance.")
            i += 1 + opts[t]
        else:
            pos.append(t); i += 1
    lo, hi = NB_POS[cmd]
    if not lo <= len(pos) <= hi: sys.exit(f"REFUS : « {cmd} » attend {lo if lo == hi else str(lo) + ' a ' + str(hi)} argument(s) positionnel(s), recu {len(pos)} : {pos}. Rien n'est lance.")
    return pos


def main():
    a = sys.argv[1:]
    if not a or a[0] not in OPTIONS: sys.exit(__doc__)
    flags = list(a); pos = valider_arguments(a); a = [a[0]] + pos          # flags = arguments d'origine (options) ; a = commande + positionnels
    opt = lambda n: flags[flags.index(n) + 1] if n in flags else None
    if a[0] != "empreinte":
        if opt("--scenario") is None: sys.exit("REFUS : --scenario <fichier.json> obligatoire (aucun scenario par defaut). Rien n'est lance.")
        appliquer_scenario(charger_scenario(opt("--scenario")))
        print(f"INFO pilote {hashlib.sha256(open(os.path.abspath(__file__), 'rb').read()).hexdigest()[:16]}... manifeste {SHA_MANIFESTE[:16]}... scenario {SC['scenario_id']} {ATT.get(opt('--scenario'), '')[:16]}... (hashes complets dans le rapport)")
    if a[0] == "empreinte":      # calcul local : l'empreinte que CORE qualifie (demande_oubli) est celle de « - <texte> »
        print(C.empreinte("- " + a[1])); return
    if a[0] in ("nuit", "oubli"): exiger_fenetre(opt("--fenetre-sha256"))      # R-M1 : avant toute connexion
    if a[0] == "nuit" and session_sans_nuit():                                  # R-M3 : go_ref (CORE : GO_E2_<AAAAMMJJ>_<NN>) obligatoire, avant toute connexion
        gr = opt("--go-ref")
        if gr is None or not GO_REF.fullmatch(gr): sys.exit("REFUS : --go-ref GO_E2_<AAAAMMJJ>_<NN> obligatoire (reference du GO de Kris pour cette nuit ; date et numero valides). Aucune connexion, aucune ecriture, aucun appel modele.")
    base = BaseNuit()          # DSN sans secret, TLS, marqueur EOS Recette, login mnemo_nuit : sinon arret
    if a[0] == "etat":
        for (m, f), nom in NOMS.items():
            c = base.carnet(m, f)
            print(nom, "-", "absent" if c is None else f"version {c['version']}, curseur {c['curseur']}, {len(c['lignes'])} ligne(s), {len(base.etat(m, f)['empreintes_oubliees'])} oubli(s), {base.compte_attentes(m, f)} attente(s)")
        return
    if a[0] == "controle":
        k = int(a[1]) if len(a) > 1 and a[1].isdigit() else None
        nuits = base.tours_nuits()
        if k is not None and f"N{k}" in nuits: base.cap = nuits[f"N{k}"]
        if k is not None and f"N{k}" in nuits: verifier_fenetre(base, k, opt("--fenetre-sha256"))
        ko = afficher(preconditions(base, k, "--core-confirme-S2" in flags, "--readmission-ratifiee" in flags, opt("--cas")))
        print("RESULTAT : " + ("preconditions satisfaites" if not ko else f"{ko} precondition(s) BLOQUANTE(S) : ne rien lancer"))
        sys.exit(0 if not ko else 1)
    if a[0] == "carnet":      # relecture qualite (donnees synthetiques) : rubrique, type, provenance, texte de chaque ligne
        if a[1] not in COMPTES: sys.exit(f"REFUS : compte inconnu « {a[1]} » (scenario : {' | '.join(COMPTES)}). Rien n'est lance.")
        if a[2] != "_compte" and a[2] not in FICHES and a[2] not in (FICHES_ROLE.get(a[1]) or {}): sys.exit(f"REFUS : fiche inconnue « {a[2]} » pour le compte {a[1]}. Rien n'est lance.")
        m = COMPTES[a[1]]; f = fiche_de(a[1], a[2])
        c = base.carnet(m, f)
        if c is None: print("carnet absent"); return
        print(f"version {c['version']}, curseur {c['curseur']}, {len(c['lignes'])} ligne(s)")
        for l in c["lignes"]:
            print(" | ".join(str(l.get(k, "")) for k in ("rubrique", "type_ligne", "source", "source_ids", "le")) + " | " + l.get("texte", ""))
        return
    if a[0] == "oubli":
        _, m, f, texte, nuit_ = a[:5]
        if m not in COMPTES: sys.exit(f"REFUS : compte inconnu « {m} » (scenario : {' | '.join(COMPTES)}). Rien n'est lance.")
        if f != "_compte" and f not in FICHES and f not in (FICHES_ROLE.get(m) or {}): sys.exit(f"REFUS : fiche inconnue « {f} » pour le compte {m}. Rien n'est lance.")
        if session_sans_nuit():
            if not re.fullmatch(r"N[1-9][0-9]*", nuit_) or int(nuit_[1:]) > int(SC["nuits"]): sys.exit(f"REFUS : nuit « {nuit_} » invalide (N1..N{SC['nuits']}). Rien n'est lance.")
            verifier_fenetre(base, int(nuit_[1:]), opt("--fenetre-sha256"), True)      # R-M1 : la fenetre resolue doit etre celle communiquee, avant toute resolution de tour
        sess = sess_ou_none(m, f, nuit_); m = COMPTES[m]; f = fiche_de(a[1], a[2]); tid = base.tour_de(m, f, sess, nuit_)
        if tid is None: sys.exit(f"aucun tour {'de la session ' + sess if sess else 'de la fenetre ' + str(nuit_)} pour ce compte et cette fiche : arret")
        if sess is None: sess = base.session_du_tour(tid)       # E2 : la session reelle du tour (plusieurs sessions possibles sur une fiche)
        emp = C.empreinte("- " + texte); paire = f"{tid}:{emp}"
        att = [x for x in (opt("--attestation") or "").split(",") if x]
        if paire not in att: sys.exit(f"BLOQUANT : attestation par paire exacte absente : fournir --attestation {paire} UNIQUEMENT apres confirmation ecrite de CORE que la qualification demande_oubli de CE tour et de CETTE empreinte est faite. Aucune ecriture.")
        q = base.qualification_lisible(m, tid, emp)
        if q is False: sys.exit(f"BLOQUANT : qualification demande_oubli lisible et ABSENTE pour la paire {paire} : sans elle la frontiere reste absente (C-6). Aucune ecriture.")
        print("INFO qualification : " + ("lue et presente" if q else "illisible sous ce login (R2-12) : l'attestation par paire exacte fait seule foi"))
        msg = lire_message(base, tid)
        if not est_demande_oubli(msg, texte): sys.exit(f"BLOQUANT : le tour source {tid} ({sess}) n'est pas une demande d'oubli de « {texte} » (« {msg} ») : aucune ecriture")
        r = base.oublier_ligne(m, f, texte, sess, tid)
        print(json.dumps(r, ensure_ascii=False))
        if not isinstance(r, dict) or r.get("frontiere") != "inscrite" or r.get("lignes_retirees", 0) < 1:
            print("STOP : frontiere NON inscrite ou aucune ligne retiree (qualification manquante, texte different de la ligne, ou ligne absente) : ne pas lancer la nuit 4 ; prevenir CORE et SECURITY."); sys.exit(2)
        print("frontiere inscrite, ligne retiree : conforme"); return
    k, choix = int(a[1]), a[2]
    idem = "--idempotence" in flags
    cible = flags[flags.index("--cible") + 1] if "--cible" in flags else None      # ex. A/F1 : un seul carnet (test d'un appel unique) ; defaut : tous les carnets de la nuit
    if cible is not None and cible not in NOMS.values(): sys.exit("--cible : " + " | ".join(NOMS.values()))
    nuits = base.tours_nuits()
    if len(nuits) < SC["nuits"]: sys.exit(f"tours synthetiques incomplets ({len(nuits)}/{SC['nuits']} nuits visibles dans mnemo_v_tours) : arret, aucune ecriture, aucun appel modele (vue vide ou jeu non depose)")
    if choix not in ("deterministe", "gemma"): sys.exit("modele : deterministe ou gemma")
    if choix not in SC["modeles_autorises"]: sys.exit(f"BLOQUANT : {choix} n'est pas autorise par le scenario {SC['scenario_id']} (autorises : {SC['modeles_autorises']})")
    if f"N{k}" not in nuits: sys.exit(f"BLOQUANT : la fenetre de la nuit N{k} n'est pas complete dans mnemo_v_tours (vue vide, tours non deposes ou nuit inexistante) : arret, aucune ecriture, aucun appel modele")
    base.cap = nuits[f"N{k}"]
    h_fen = verifier_fenetre(base, k, opt("--fenetre-sha256"), True)
    ko_pre = afficher(preconditions(base, k, "--core-confirme-S2" in flags, "--readmission-ratifiee" in flags, opt("--cas"), cible))
    if ko_pre: sys.exit(f"{ko_pre} precondition(s) BLOQUANTE(S) : nuit {k} non lancee, aucune ecriture, aucun appel modele")
    modele = modele_deterministe if choix == "deterministe" else modele_gemma()
    compteur = {"n": 0}                                                       # P-4 : appels au modele OBSERVES (un par appel reel de la fonction modele)
    brut_modele = modele
    def modele(entree):
        compteur["n"] += 1
        return brut_modele(entree)
    avant = {nom: (base.carnet(m, f) or {"curseur": 0})["curseur"] for (m, f), nom in NOMS.items()}
    print(f"== nuit {k}, scenario {SC['scenario_id']}, plafond de lecture : tour {base.cap}, modele {choix}, login {base.LOGIN_ATTENDU} ==")
    res = {}
    go_ref = opt("--go-ref")
    exec_id = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ") + "_" + uuid.uuid4().hex[:8]      # R-M3 : identifiant d'execution DISTINCT a chaque tentative ou reprise
    nom_f = os.path.join("rapports", f"qualif_integree_nuit_{k}_{choix}" + (f"_test_{cible.replace('/', '-')}" if cible else "") + (f"_{go_ref}_{exec_id}" if go_ref else "") + ".json")
    os.makedirs(os.path.join(ICI, "rapports"), exist_ok=True)      # sous-dossier : le controle d'integrite ne lit que le niveau du pilote, un rapport ne bloque donc jamais le lancement suivant
    def ecrire_rapport(statut, ko_=()):
        rap = {"version": C.VERSION, "statut": statut, "go_ref": go_ref, "execution_id": exec_id, "nuit": k, "modele": choix, "date": datetime.now(timezone.utc).isoformat(), "resultats": res, "invariants_ko": list(ko_), "preconditions": "satisfaites", "scenario": SC["scenario_id"], "fenetre_sha256": h_fen, "fenetre_ids": (base.fenetres_figees() if session_sans_nuit() else None), "cas": opt("--cas"), "appels_modele_total": compteur["n"], "sha256_pilote": hashlib.sha256(open(os.path.abspath(__file__), "rb").read()).hexdigest(), "sha256_manifeste": SHA_MANIFESTE, "sha256_scenario": ATT.get(opt("--scenario")), "attestation_core_S2": "--core-confirme-S2" in flags, "readmission_ratifiee": "--readmission-ratifiee" in flags}
        open(os.path.join(ICI, nom_f), "w", encoding="utf-8").write(json.dumps(rap, ensure_ascii=False, indent=1))
    ecrire_rapport("en_cours")                                    # rapport ecrit des le depart puis apres chaque carnet : une interruption laisse un rapport partiel rattache au go_ref
    for (m, f), nom in NOMS.items():
        if cible is not None and nom != cible: continue
        t0 = time.perf_counter(); n0 = compteur["n"]
        try: r = C.consolider(base, modele, m, f)
        except BaseException as e_:
            res[nom] = {"erreur": type(e_).__name__}; ecrire_rapport("interrompu", [f"{nom} : consolidation interrompue ({type(e_).__name__}) : reprise = meme go_ref, nouvel identifiant d'execution ; les carnets deja consolides ne sont pas reconsolides (curseur)"]); raise
        duree = round(time.perf_counter() - t0, 2)
        res[nom] = {"duree_s": duree, "appels_modele": compteur["n"] - n0, **{x: r[x] for x in ("action", "version", "curseur", "alerte", "motif", "mode", "a_confirmer_ajoutes", "a_confirmer_refuses", "a_confirmer_perdus", "a_confirmer_rattrapes", "a_confirmer_expires", "reprises_tentees", "redeclarations_apres_oubli", "oublis_retires") if x in r}}
        print(nom, json.dumps(res[nom], ensure_ascii=False))
        ecrire_rapport("en_cours")
    ko = invariants(base, avant)
    if idem:      # idempotence : un second passage sur les memes tours ne doit rien ecrire (meme version, meme curseur, aucune consolidation)
        for (m, f), nom in NOMS.items():
            if cible is not None and nom != cible: continue
            v1 = base.carnet(m, f); n1 = compteur["n"]; r2 = C.consolider(base, modele, m, f); v2 = base.carnet(m, f)
            if compteur["n"] != n1: ko.append(f"{nom} : second passage : {compteur['n'] - n1} appel(s) au modele (attendu 0)")
            stable = (v1 is None and v2 is None) or (v1 and v2 and v1["version"] == v2["version"] and v1["curseur"] == v2["curseur"])
            if not stable or r2.get("action") == "consolide": ko.append(f"{nom} : second passage non idempotent ({r2.get('action')})")
            res[nom]["idempotence"] = "ok" if stable and r2.get("action") != "consolide" else "ECHEC"
        print("idempotence :", "conforme" if not any("idempotent" in x for x in ko) else "ECHEC")
    for x in ko: print("ECHEC invariant :", x)
    ecrire_rapport("termine" if not ko else "termine_avec_ecarts", ko)
    print(f"RESULTAT : {'conforme' if not ko else str(len(ko)) + ' invariant(s) en echec'} ; rapport : {nom_f}")
    sys.exit(0 if not ko else 1)


if __name__ == "__main__":
    main()
