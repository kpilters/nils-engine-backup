# QUALYS ALP-IQ-02 : controles IQ 1, 2, 3, 8 + traces D-057, NC-1, O-1, O-4, RB-13.3, R4 (comptage).
# Sorties : comptages, empreintes, chemins, statuts. Aucun contenu de fichier importe n'est affiche.
import hashlib, os, subprocess, sys, json, collections, re
GIT = r"C:\Program Files\Git\cmd\git.exe"
REPO = r"C:\NILS\nils-engine"
Q = r"C:\NILS\quarantaine\LOT-I"
CLONE = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
LOTS = {"I0-integrite": "LISTE_I0-integrite.tsv", "I1-A": "LISTE_I1-A.tsv", "I1-B": "LISTE_I1-B.tsv",
        "I1-MEM": "LISTE_I1-MEM.tsv", "I3": "LISTE_I3.tsv"}
IMP = ("IMPORTE", "ECART_MANIFESTE_ACCEPTE")
PFX = "\\\\?\\"
out = collections.OrderedDict(); anom = []
def lp(p): return PFX + os.path.normpath(os.path.abspath(p))
def rb(p):
    with open(lp(p), "rb") as f: return f.read()
def sha(b): return hashlib.sha256(b).hexdigest()
def git(*a): return subprocess.run([GIT, "-C", REPO] + list(a), capture_output=True).stdout
def tsv(p, key):
    raw = rb(p)
    out["fmt:" + key] = {"bom": raw.startswith(b"\xef\xbb\xbf"), "crlf": raw.count(b"\r\n"), "lf_final": raw.endswith(b"\n"), "sha256": sha(raw)}
    return [l.split("\t") for l in raw.decode("utf-8").split("\n") if l != ""]

liste, msrc = {}, {}
for lot, lf in LOTS.items():
    L = tsv(os.path.join(REPO, "preparation", "LOT-I", "listes", lf), lf)
    M = tsv(os.path.join(Q, lot + ".manifeste_source.tsv"), lot + ".msrc")
    liste[lot] = collections.OrderedDict((r[0], r[1] if len(r) > 1 else None) for r in L)
    msrc[lot] = {r[0]: r[1] for r in M}
    out["liste_" + lot] = {"lignes": len(L), "uniques": len(liste[lot]), "msrc": len(M), "chemins_egaux": set(liste[lot]) == set(msrc[lot]),
                          "msrc_non64": sum(1 for v in msrc[lot].values() if not re.fullmatch(r"[0-9a-f]{64}", v))}

qhash = {}
for lot in LOTS:
    root = os.path.join(Q, lot); names = set(); links = 0
    for dp, dn, fn in os.walk(lp(root)):
        links += sum(1 for n in fn + dn if os.path.islink(os.path.join(dp, n)))
        for n in fn: names.add(os.path.relpath(os.path.join(dp, n), lp(root)).replace("\\", "/"))
    ln = set(liste[lot])
    out["Q_" + lot] = {"fichiers": len(names), "INATTENDU": len(names - ln), "absents": len(ln - names), "liens": links}
    eqm = eql = nel = 0
    for rel in sorted(names & ln):
        h = sha(rb(os.path.join(root, rel))); qhash[(lot, rel)] = h
        if h == msrc[lot].get(rel): eqm += 1
        else: anom.append(["Q!=msrc", lot, rel])
        lv = liste[lot][rel]
        if lv and re.fullmatch(r"[0-9a-f]{64}", lv):
            if lv == h: eql += 1
            else: nel += 1; out.setdefault("Q_ne_liste", []).append([lot, rel])
    out["Q_" + lot].update({"Q=msrc": eqm, "Q=liste": eql, "Q!=liste": nel})

MI = os.path.join(REPO, "docs", "reference", "patrimoine", "MANIFESTE_IMPORT_LOT_I.txt")
TO = os.path.join(REPO, "docs", "reference", "patrimoine", "TABLE_ORIGINE_LOT_I.tsv")
mi = tsv(MI, "MI"); hdr = mi[0]; mi = [dict(zip(hdr, r)) for r in mi[1:]]
to = tsv(TO, "TO"); th = to[0]; to = [dict(zip(th, r)) for r in to[1:]]
out["MI_lignes"] = len(mi); out["TO_lignes"] = len(to)
out["MI_champs_irreguliers"] = sum(1 for r in mi if len(r) != len(hdr)); out["TO_champs_irreguliers"] = sum(1 for r in to if len(r) != len(th))
out["MI_statuts"] = {"|".join(k): v for k, v in sorted(collections.Counter((r["lot"], r["statut"], r["portee"]) for r in mi).items())}
out["MI_statuts_total"] = dict(collections.Counter(r["statut"] for r in mi))
out["MI_statuts_LISTE"] = dict(collections.Counter(r["statut"] for r in mi if r["portee"] == "LISTE"))
for lot in LOTS:
    keys = [r["chemin_relatif_lot"] for r in mi if r["lot"] == lot and r["portee"] == "LISTE"]
    out["completude_" + lot] = {"lignes": len(keys), "taille_liste": len(liste[lot]), "egal": set(keys) == set(liste[lot]), "doublons": len(keys) - len(set(keys))}
k5 = lambda r: (r["lot"], r["chemin_N"], r["sha256_observe"], r["statut"], r["portee"])
out["TO=MI(5 champs)"] = collections.Counter(map(k5, mi)) == collections.Counter(map(k5, to))
out["TO=MI(ordre, 5 champs)"] = [k5(a) for a in mi] == [k5(b) for b in to]
out["abs_lecteur_MI"] = sum(1 for r in mi for v in r.values() if re.search(r"[A-Za-z]:[\\/]|^[\\/]", v or ""))
out["abs_lecteur_TO"] = sum(1 for r in to for v in r.values() if re.search(r"[A-Za-z]:[\\/]|^[\\/]", v or ""))

ls = [x for x in git("ls-files", "-z").decode("utf-8").split("\0") if x]; lsset = set(ls)
out["ls_files"] = len(ls)
blob = {p: sha(subprocess.run([GIT, "-C", REPO, "cat-file", "blob", "HEAD:" + p], capture_output=True).stdout) for p in ls}
bv = collections.Counter(blob.values())
clone = {}
for p in ls:
    fp = os.path.join(CLONE, p)
    clone[p] = sha(rb(fp)) if os.path.exists(lp(fp)) else None
out["clone=blob"] = sum(1 for p in ls if clone[p] == blob[p]); out["clone!=blob"] = [p for p in ls if clone[p] != blob[p]]
# copie de travail = blob
wt = {p: (sha(rb(os.path.join(REPO, p))) if os.path.exists(lp(os.path.join(REPO, p))) else None) for p in ls}
out["copie_travail!=blob"] = [p for p in ls if wt[p] != blob[p]]

imp = [r for r in mi if r["statut"] in IMP]
ok = 0; crlf = 0
for r in imp:
    lot, rel, n, h = r["lot"], r["chemin_relatif_lot"], r["chemin_N"], r["sha256_observe"]
    vals = {"MI": h, "msrc": msrc[lot].get(rel), "Q": qhash.get((lot, rel)), "blob": blob.get(n), "clone": clone.get(n), "wt": wt.get(n)}
    lv = liste[lot].get(rel)
    if r["statut"] == "IMPORTE" and lv and re.fullmatch(r"[0-9a-f]{64}", lv): vals["liste"] = lv
    if len(set(vals.values())) == 1 and None not in vals.values(): ok += 1
    else: anom.append(["egalite", lot, rel, {k: (v[:12] if v else v) for k, v in vals.items()}])
    qb = rb(os.path.join(Q, lot, rel))
    if len(qb) != int(r["taille"]): anom.append(["taille", lot, rel])
    if b"\r\n" in qb: crlf += 1
out["importes"] = len(imp); out["importes_toutes_egalites"] = ok; out["importes_N_uniques"] = len(set(r["chemin_N"] for r in imp)); out["importes_CRLF_info"] = crlf
out["importes_par_statut"] = dict(collections.Counter(r["statut"] for r in imp))
out["importes_par_lot"] = dict(collections.Counter(r["lot"] for r in imp))

# D-057 : 3 ECART_MANIFESTE_ACCEPTE
tob = {(r["lot"], r["chemin_N"], r["sha256_observe"]): r for r in to}
ec = []
for r in mi:
    if r["statut"] != "ECART_MANIFESTE_ACCEPTE": continue
    lot, rel = r["lot"], r["chemin_relatif_lot"]; lv = liste[lot].get(rel); q = qhash.get((lot, rel))
    t = tob.get((lot, r["chemin_N"], r["sha256_observe"]), {})
    ec.append({"lot": lot, "rel": rel, "attendu(liste)": lv, "observe(Q)": q, "attendu!=observe": lv != q,
               "MI_marq_attendu": bool(lv) and lv in r["marquages"], "MI_marq_observe": bool(q) and q in r["marquages"], "MI_marq_D057": "D-057" in r["marquages"],
               "TO_marq_attendu": bool(lv) and lv in t.get("marquages", ""), "TO_marq_observe": bool(q) and q in t.get("marquages", ""), "TO_marq_D057": "D-057" in t.get("marquages", ""),
               "TO_sha_ref": t.get("sha256_reference"), "TO_source_ref": t.get("source_reference"),
               "NON_APPLIQUE_MI": "NON APPLIQU" in r["marquages"], "NON_APPLIQUE_TO": "NON APPLIQU" in t.get("marquages", ""),
               "dans_index": r["chemin_N"] in lsset})
out["ECART"] = ec
out["DIVERGENT_MI"] = sum(1 for r in mi if r["statut"] == "DIVERGENT"); out["DIVERGENT_TO"] = sum(1 for r in to if r["statut"] == "DIVERGENT")
out["ECART_MANIFESTE_non_accepte"] = sum(1 for r in mi + to if r["statut"] == "ECART_MANIFESTE")
# NC-1 : ligne I1-B
out["NC1_I1B"] = [{"src": s, "statut": r["statut"], "marquages": r["marquages"]} for s, T in (("MI", mi), ("TO", to)) for r in T if r["lot"] == "I1-B"]
out["NC1_compte_foi_TO"] = sum(1 for r in to if "A fait foi" in r["marquages"] and "D-054" in r["marquages"])
# O-1 : 8 fichiers E1_B5
b5 = [r for r in to if r["lot"] == "I1-A" and "/E1_B5/" in "/" + r["chemin_N"] and r["statut"] in IMP]
b5man = rb(os.path.join(Q, "I1-A", "v2", "E1_B5", "SHA256_B5.txt")) if os.path.exists(lp(os.path.join(Q, "I1-A", "v2", "E1_B5", "SHA256_B5.txt"))) else b""
out["O1"] = {"E1_B5_importes": len(b5), "source_ref": dict(collections.Counter(r["source_reference"] for r in b5)),
             "ref64": sum(1 for r in b5 if re.fullmatch(r"[0-9a-f]{64}", r["sha256_reference"])),
             "ref_presente_dans_SHA256_B5": sum(1 for r in b5 if r["sha256_reference"] and r["sha256_reference"].encode() in b5man.lower()),
             "ref=observe": sum(1 for r in b5 if r["sha256_reference"] == r["sha256_observe"])}
out["TO_IMPORTE_source_ref_?"] = sum(1 for r in to if r["statut"] in IMP and r["source_reference"].strip() in ("", "?"))
out["TO_IMPORTE_ref64_et_source_?"] = [r["chemin_N"] for r in to if r["statut"] in IMP and re.fullmatch(r"[0-9a-f]{64}", r["sha256_reference"]) and r["source_reference"].strip() in ("", "?")]
out["TO_IMPORTE_sans_proprio"] = sum(1 for r in to if r["statut"] in IMP and not r["proprietaire"].strip())

# non importes
nonimp = [r for r in mi if r["statut"] not in IMP]; c = collections.Counter()
for r in nonimp:
    if r["chemin_N"] and r["chemin_N"] in lsset: anom.append(["non importe dans index", r["lot"], r["chemin_relatif_lot"], r["statut"]])
    h = qhash.get((r["lot"], r["chemin_relatif_lot"]))
    if h and h in bv: out.setdefault("non_importe_hash_dans_index", []).append([r["lot"], r["chemin_relatif_lot"], r["statut"], [p for p in ls if blob[p] == h]])
    if (r["statut"] == "EXCLU" or r["portee"] != "LISTE") and r["sha256_observe"]: anom.append(["empreinte sur exclu/ecarte", r["lot"], r["chemin_relatif_lot"]])
    c[r["statut"] + "|" + r["portee"]] += 1
out["non_importes"] = dict(c)
# RB-13.3 : cas nommes
cas = {"S1": "REPONSE_FANZONE_E2-0_contrat_identite_Fanzone_vers_EOS_2026-11-27.md", "S2": "LOT1_preuves_LECTURE_SEULE.sql",
       "S3": "LOT2a_DOSSIER_QUALIFICATION_SECURITY.md", "S4": "ESSAI_2a_resultat.md", "S5": "C4_synthese_appelants_et_non_resolus_28-11.md",
       "P1": "GOUVERNANCE_IDENTITES_P1_v1_1.md", "P5": "E2P_01_commandes_W3.md", "P2": "appelant_p2a_sdk.js", "P3": "codes_noeuds_p2a.json", "P4": "plan_87_tours.json"}
rb133 = {}
for k, base in cas.items():
    rows = [r for r in mi if r["chemin_relatif_lot"].split("/")[-1] == base and r["portee"] == "LISTE"]
    rb133[k] = [{"lot": r["lot"], "statut": r["statut"], "dans_index": r["chemin_N"] in lsset if r["chemin_N"] else False,
                 "hash_dans_index": qhash.get((r["lot"], r["chemin_relatif_lot"])) in bv} for r in rows]
out["RB133_cas"] = rb133
gp = [r for r in mi if r["statut"] == "DIFFERE" and r["portee"] == "LISTE" and r["G+"] not in ("", "0")]
out["RB133_DIFFERE_Gplus"] = {"n": len(gp), "par_lot": dict(collections.Counter(r["lot"] for r in gp)),
                              "dans_index": sum(1 for r in gp if r["chemin_N"] in lsset or qhash.get((r["lot"], r["chemin_relatif_lot"])) in bv)}
out["DIFFERE_LISTE_motifs"] = dict(collections.Counter(r["motif"][:60] for r in mi if r["statut"] == "DIFFERE" and r["portee"] == "LISTE"))
# index : nouveaux vs main
base = set(x for x in git("ls-tree", "-r", "-z", "--name-only", "main").decode().split("\0") if x)
in_n = set(r["chemin_N"] for r in imp)
nouv = sorted(lsset - base)
out["nouveaux_vs_main"] = len(nouv); out["nouveaux_hors_MI"] = [p for p in nouv if p not in in_n]
out["main_modifies_ou_supprimes"] = [p for p in base if p not in lsset or sha(git("cat-file", "blob", "main:" + p)) != blob.get(p)]
out["MI_N_absent_index"] = [n for n in in_n if n not in lsset]
roots = ("contrats/", "docs/reference/patrimoine/", "outils/integrite/")
out["importes_hors_racines"] = [n for n in in_n if not n.startswith(roots)]
out["index_sous_racines_hors_MI"] = [p for p in ls if p.startswith(roots) and p not in in_n]
out["par_racine"] = dict(collections.Counter(next(x for x in roots if n.startswith(x)) for n in in_n if n.startswith(roots)))
for k, v in {"v04": "461dccd609f0a606899f9b9a3a9f495a4f04721789a42ef68168bb13e303f2af", "sign_r4aig_v2": "c5fa429b1d36dc72f76c69da9290f26d430515b1aa281e4d17d00f680dca16a7",
             "AL-C1": "41dc385e03581949f67253cfdca269beb4f16de12d7950543e13e37b27c3fae1", "R1_piece": "f2c50e9984c39c67b95efb44b3d2e9e658296fd8a3173c84b5afaa5dc68f28d7",
             "a01d78c7": "a01d78c7"}.items():
    out["blob_" + k] = len([p for p in ls if blob[p].startswith(v)]); out["Q_" + k] = len([1 for h in qhash.values() if h.startswith(v)])

# R4 (expressions de QUALYS, ecrites d'apres SEC-NE-13 §5), comptage sur les copies de Q des importes
MOIS = r"(?:janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[ûu]t|septembre|octobre|novembre|d[ée]cembre)"
DATE = r"(?:\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}|\d{1,2}(?:er)?\s+" + MOIS + r")"
NAIS = re.compile(r"(?i)(?:\bnaissance\b|(?<![\w])n(?:é|\\u00e9|e\u0301)e?\s+le\b).{0,40}?" + DATE)
NAIS_LARGE = re.compile(r"(?i)(?:naissance|n(?:é|\\u00e9|e\u0301)e?\s+le).{0,40}?" + DATE)
MAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")
NONPERS = re.compile(r"(?i)^(noreply@.*|.*@(?:[\w.-]*\.)?(?:example\.(?:com|org|net)|localhost)|.*\.(?:test|invalid|local|localhost))$")
TEL = re.compile(r"(?<![A-Za-z0-9])(\+33\s?|0)[1-9]([\s.-]?\d{2}){4}(?![A-Za-z0-9])")
r4 = collections.Counter(); r4_pos = []
newc = set(x for c_ in ("ca942d9", "7847886", "5c0f508", "73b0293") for x in git("diff-tree", "--no-commit-id", "-r", "--name-only", "-z", c_).decode().split("\0") if x)
for r in imp:
    t = rb(os.path.join(Q, r["lot"], r["chemin_relatif_lot"])).decode("utf-8", "replace")
    mails = [m for m in MAIL.findall(t) if not NONPERS.match(m)]
    v = (len(mails), len(NAIS.findall(t)), len(NAIS_LARGE.findall(t)), len(TEL.findall(t)))
    grp = "cycle1" if r["chemin_N"] in newc else "IQ01"
    r4[grp + "_fichiers"] += 1
    for nm, x in zip(("courriel_perso", "naissance", "naissance_large", "telephone"), v):
        if x: r4[grp + "_" + nm] += 1
    if grp == "cycle1" and any(v[:2] + v[3:]): r4_pos.append([r["lot"], r["chemin_relatif_lot"], v])
out["R4"] = dict(r4); out["R4_positifs_cycle1"] = r4_pos
out["cycle1_fichiers_ajoutes"] = len(newc); out["cycle1_hors_MI"] = [p for p in newc if p not in in_n]
json.dump(sorted(newc), open(os.path.join(HERE, "cycle1.json"), "w"))
json.dump({"out": out, "anomalies": anom}, sys.stdout, indent=1, ensure_ascii=True, default=list)
