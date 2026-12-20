from flask import Flask, render_template, request, jsonify, send_file
from io import StringIO
import csv

app = Flask(__name__)

def compatible(a, w):
    # Harte Anforderungen: nur objektive Wohnungsmerkmale.
    if a.get("max_rent") is not None and w["rent"] > a["max_rent"]:
        return False
    if w["rooms"] < a["min_rooms"]:
        return False
    if a.get("needs_accessible") and not w["accessible"]:
        return False
    if a.get("needs_elevator") and not w["elevator"]:
        return False
    if a.get("needs_step_free") and not w["step_free"]:
        return False
    return True

def applicant_score(a):
    # Transparenter Demo-Indikator, keine automatische Mietentscheidung.
    # Bewertet nur angegebene, sachbezogene Informationen.
    affordability = a.get("affordability", 5)       # 1..10
    docs = a.get("documents", 5)                   # 1..10
    fit = a.get("requirement_clarity", 5)           # 1..10
    return round(0.5 * affordability + 0.3 * docs + 0.2 * fit, 2)

def gale_shapley(applicants, homes, applicant_prefs, home_prefs):
    # Bewerber machen Vorschläge. Jede Wohnung nimmt vorläufig
    # den höchstplatzierten akzeptablen Bewerber an.
    rank = {
        h["id"]: {a_id: i for i, a_id in enumerate(home_prefs[h["id"]])}
        for h in homes
    }
    free = [a["id"] for a in applicants]
    next_choice = {a["id"]: 0 for a in applicants}
    matched = {}

    while free:
        a_id = free.pop(0)
        prefs = applicant_prefs.get(a_id, [])
        if next_choice[a_id] >= len(prefs):
            continue
        h_id = prefs[next_choice[a_id]]
        next_choice[a_id] += 1

        if h_id not in matched:
            matched[h_id] = a_id
        else:
            current = matched[h_id]
            if rank[h_id][a_id] < rank[h_id][current]:
                matched[h_id] = a_id
                free.append(current)
            else:
                free.append(a_id)
    return matched

def run_matching(data):
    applicants = data.get("applicants", [])
    homes = data.get("homes", [])
    applicant_by_id = {a["id"]: a for a in applicants}
    home_by_id = {h["id"]: h for h in homes}

    # Nur wechselseitig akzeptable Paare kommen in die Präferenzlisten.
    applicant_prefs = {}
    for a in applicants:
        options = [h for h in homes if compatible(a, h)]
        # Bewerberpräferenz: möglichst geringe Miete, danach mehr Zimmer.
        options.sort(key=lambda h: (h["rent"], -h["rooms"], h["id"]))
        applicant_prefs[a["id"]] = [h["id"] for h in options]

    home_prefs = {}
    for h in homes:
        eligible = [a for a in applicants if compatible(a, h)]
        # Wohnung priorisiert den transparenten Sach-Fit-Score.
        eligible.sort(key=lambda a: (-applicant_score(a), a["id"]))
        home_prefs[h["id"]] = [a["id"] for a in eligible]

    result = gale_shapley(applicants, homes, applicant_prefs, home_prefs)
    pairs = []
    for h_id, a_id in result.items():
        pairs.append({
            "home": home_by_id[h_id],
            "applicant": applicant_by_id[a_id],
            "score": applicant_score(applicant_by_id[a_id])
        })
    pairs.sort(key=lambda x: x["home"]["id"])
    unmatched = [a for a in applicants if a["id"] not in set(result.values())]
    vacant = [h for h in homes if h["id"] not in result]
    return {
        "pairs": pairs,
        "unmatched": unmatched,
        "vacant": vacant,
        "eligible_pairs": sum(len(v) for v in applicant_prefs.values()),
        "applicant_prefs": applicant_prefs,
        "home_prefs": home_prefs
    }

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/")
def index():
    return render_template("index.html")

@app.post("/api/match")
def match():
    data = request.get_json(force=True)
    return jsonify(run_matching(data))

@app.post("/api/export")
def export():
    data = request.get_json(force=True)
    result = run_matching(data)
    output = StringIO()
    writer = csv.writer(output, delimiter=";")
    writer.writerow(["Wohnung", "Bewerber", "Miete_EUR", "Zimmer", "Fit_Score"])
    for p in result["pairs"]:
        writer.writerow([p["home"]["name"], p["applicant"]["name"],
                         p["home"]["rent"], p["home"]["rooms"], p["score"]])
    from flask import Response
    return Response("\ufeff" + output.getvalue(), mimetype="text/csv",
                    headers={"Content-Disposition": "attachment; filename=matching_ergebnis.csv"})

if __name__ == "__main__":
    import os
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=False)
