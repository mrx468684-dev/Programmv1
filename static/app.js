const state = { applicants: [], homes: [], lastResult: null };
const $ = id => document.getElementById(id);
const uid = prefix => prefix + "_" + Math.random().toString(36).slice(2, 10);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function persist(){try{localStorage.setItem("wohnraum_demo",JSON.stringify(state))}catch(e){}}
function load(){try{const x=JSON.parse(localStorage.getItem("wohnraum_demo")||"null");if(x){state.applicants=x.applicants||[];state.homes=x.homes||[]}}catch(e){}}
function showTab(name){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.id===name))}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.goto)));
$("addApplicantBtn").onclick=()=>$("aName").focus();
$("addHomeBtn").onclick=()=>$("hName").focus();

function applicantScore(a){return (a.affordability*.5+a.documents*.3+a.requirement_clarity*.2).toFixed(1)}
function render(){
 $("statApplicants").textContent=state.applicants.length.toLocaleString("de-DE");
 $("statHomes").textContent=state.homes.length.toLocaleString("de-DE");
 $("statMatched").textContent=state.lastResult?state.lastResult.pairs.length.toLocaleString("de-DE"):"–";
 $("statPairs").textContent=state.lastResult?state.lastResult.eligible_pairs.toLocaleString("de-DE"):"–";
 $("applicantCount").textContent=state.applicants.length+" Einträge";
 $("homeCount").textContent=state.homes.length+" Einträge";
 $("applicantRows").innerHTML=state.applicants.slice(0,250).map(a=>`<tr><td><strong>${esc(a.name)}</strong></td><td>${a.max_rent.toLocaleString("de-DE")} €</td><td>${a.min_rooms}</td><td><span class="pill ${a.needs_accessible?"":"no"}">${a.needs_accessible?"Ja":"Nein"}</span></td><td><span class="pill ${a.needs_elevator?"":"no"}">${a.needs_elevator?"Ja":"Nein"}</span></td><td>${applicantScore(a)}/10</td><td><button class="delete" title="Bearbeiten" data-edit-a="${a.id}">✎</button><button class="delete" title="Löschen" data-del-a="${a.id}">×</button></td></tr>`).join("");
 $("homeRows").innerHTML=state.homes.slice(0,250).map(h=>`<tr><td><strong>${esc(h.name)}</strong></td><td>${h.rent.toLocaleString("de-DE")} €</td><td>${h.rooms}</td><td>${h.area?h.area+" m²":"–"}</td><td><span class="pill ${h.accessible?"":"no"}">${h.accessible?"Ja":"Nein"}</span></td><td><span class="pill ${h.elevator?"":"no"}">${h.elevator?"Ja":"Nein"}</span></td><td><button class="delete" title="Bearbeiten" data-edit-h="${h.id}">✎</button><button class="delete" title="Löschen" data-del-h="${h.id}">×</button></td></tr>`).join("");
 document.querySelectorAll("[data-edit-a]").forEach(b=>b.onclick=()=>{
  const a=state.applicants.find(x=>x.id===b.dataset.editA); if(!a)return;
  $("aEditId").value=a.id;$("aName").value=a.name;$("aRent").value=a.max_rent;$("aRooms").value=a.min_rooms;
  $("aAfford").value=a.affordability;$("aDocs").value=a.documents;$("aClarity").value=a.requirement_clarity;
  $("aAccessible").checked=a.needs_accessible;$("aElevator").checked=a.needs_elevator;$("aStepFree").checked=a.needs_step_free;
  $("aSubmit").textContent="Änderungen speichern";$("aName").scrollIntoView({behavior:"smooth",block:"center"});$("aName").focus();
 });
 document.querySelectorAll("[data-edit-h]").forEach(b=>b.onclick=()=>{
  const h=state.homes.find(x=>x.id===b.dataset.editH); if(!h)return;
  $("hEditId").value=h.id;$("hName").value=h.name;$("hRent").value=h.rent;$("hRooms").value=h.rooms;$("hArea").value=h.area||"";
  $("hAccessible").checked=h.accessible;$("hElevator").checked=h.elevator;$("hStepFree").checked=h.step_free;
  $("hSubmit").textContent="Änderungen speichern";$("hName").scrollIntoView({behavior:"smooth",block:"center"});$("hName").focus();
 });
 document.querySelectorAll("[data-del-a]").forEach(b=>b.onclick=()=>{state.applicants=state.applicants.filter(x=>x.id!==b.dataset.delA);state.lastResult=null;persist();render()});
 document.querySelectorAll("[data-del-h]").forEach(b=>b.onclick=()=>{state.homes=state.homes.filter(x=>x.id!==b.dataset.delH);state.lastResult=null;persist();render()});
}
$("applicantForm").onsubmit=e=>{e.preventDefault();const id=$("aEditId").value||uid("a");const item={id,name:$("aName").value.trim(),max_rent:+$("aRent").value,min_rooms:+$("aRooms").value,affordability:+$("aAfford").value,documents:+$("aDocs").value,requirement_clarity:+$("aClarity").value,needs_accessible:$("aAccessible").checked,needs_elevator:$("aElevator").checked,needs_step_free:$("aStepFree").checked};const i=state.applicants.findIndex(x=>x.id===id);if(i>=0)state.applicants[i]=item;else state.applicants.push(item);e.target.reset();$("aEditId").value="";$("aSubmit").textContent="Bewerber speichern";$("aRooms").value=2;$("aAfford").value=7;$("aDocs").value=8;$("aClarity").value=8;state.lastResult=null;persist();render();toast(i>=0?"Bewerber aktualisiert.":"Bewerber gespeichert.")};
$("homeForm").onsubmit=e=>{e.preventDefault();const id=$("hEditId").value||uid("h");const item={id,name:$("hName").value.trim(),rent:+$("hRent").value,rooms:+$("hRooms").value,area:+$("hArea").value||null,accessible:$("hAccessible").checked,elevator:$("hElevator").checked,step_free:$("hStepFree").checked};const i=state.homes.findIndex(x=>x.id===id);if(i>=0)state.homes[i]=item;else state.homes.push(item);e.target.reset();$("hEditId").value="";$("hSubmit").textContent="Wohnung speichern";$("hRooms").value=2;state.lastResult=null;persist();render();toast(i>=0?"Wohnung aktualisiert.":"Wohnung gespeichert.")};

function randomName(i){const first=["Alex","Sam","Mira","Noah","Lina","Emil","Lea","Milan","Nora","Jonas","Kim","Robin","Maya","Luca","Jana","Elias"];const last=["Meyer","Schmidt","Fischer","Weber","Wagner","Becker","Hoffmann","Schulz","Koch","Richter","Wolf","Neumann"];return first[i%first.length]+" "+last[Math.floor(i/first.length)%last.length]+" "+(Math.floor(i/192)+1)}
function generate(){
 state.applicants=[];state.homes=[];
 for(let i=0;i<1000;i++){const accessible=i%13===0,elevator=accessible||i%5===0;state.applicants.push({id:"a"+i,name:randomName(i),max_rent:550+(i*37%1050),min_rooms:1+i%4,affordability:4+i%7,documents:5+(i*3)%6,requirement_clarity:5+(i*7)%6,needs_accessible:accessible,needs_elevator:elevator,needs_step_free:i%17===0})}
 for(let i=0;i<1000;i++){const accessible=i%7===0;state.homes.push({id:"h"+i,name:"Wohnung "+String(i+1).padStart(4,"0")+" · "+["Nord","Süd","Ost","West"][i%4],rent:450+(i*43%1250),rooms:1+i%5,area:28+(i*11%115),accessible,elevator:accessible||i%4===0,step_free:accessible||i%6===0})}
 state.lastResult=null;persist();render();$("generateStatus").textContent="1.000 Bewerber und 1.000 Wohnungen erstellt.";toast("2.000 Beispieldatensätze generiert.");
}
$("generateBtn").onclick=()=>{if((state.applicants.length||state.homes.length)&&!confirm("Bestehende Datensätze wirklich durch Beispieldaten ersetzen?"))return;generate()};

async function runMatching(){
 if(!state.applicants.length||!state.homes.length){toast("Bitte mindestens einen Bewerber und eine Wohnung anlegen.");return}
 $("runBtn").textContent="Berechne…";$("runBtn2").textContent="Berechne…";
 try{const r=await fetch("/api/match",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({applicants:state.applicants,homes:state.homes})});if(!r.ok)throw new Error("Serverfehler");state.lastResult=await r.json();renderResults();render();showTab("results");toast("Matching berechnet.");}
 catch(e){toast("Berechnung fehlgeschlagen: "+e.message)}
 finally{$("runBtn").innerHTML='Matching berechnen <span>↗</span>';$("runBtn2").textContent="Neu berechnen"}
}
$("runBtn").onclick=runMatching;$("runBtn2").onclick=runMatching;
function renderResults(){
 const r=state.lastResult;if(!r)return;
 $("resultNotice").textContent=`${r.pairs.length} Zuordnungen · ${r.unmatched.length} nicht vermittelte Bewerber · ${r.vacant.length} freie Wohnungen · ${r.eligible_pairs.toLocaleString("de-DE")} kompatible Bewerber-Wohnungs-Paare.`;
 $("resultRows").innerHTML=r.pairs.slice(0,1000).map(p=>`<tr><td><strong>${esc(p.home.name)}</strong></td><td>${esc(p.applicant.name)}</td><td>${p.home.rent.toLocaleString("de-DE")} €</td><td>${p.home.rooms}</td><td>${p.score}/10</td></tr>`).join("");
 $("unmatchedList").innerHTML=r.unmatched.length?r.unmatched.slice(0,30).map(a=>`<div class="empty">${esc(a.name)}</div>`).join("")+(r.unmatched.length>30?`<small>und ${r.unmatched.length-30} weitere</small>`:""):"Alle Bewerber vermittelt.";
 $("vacantList").innerHTML=r.vacant.length?r.vacant.slice(0,30).map(h=>`<div class="empty">${esc(h.name)}</div>`).join("")+(r.vacant.length>30?`<small>und ${r.vacant.length-30} weitere</small>`:""):"Alle Wohnungen vergeben.";
}
$("exportBtn").onclick=async()=>{if(!state.lastResult){toast("Bitte zuerst ein Matching berechnen.");return}const r=await fetch("/api/export",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({applicants:state.applicants,homes:state.homes})});const blob=await r.blob();const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="matching_ergebnis.csv";a.click();URL.revokeObjectURL(url)};
load();render();
