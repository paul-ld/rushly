var De=864e5,Ve=e=>String(e).padStart(2,"0"),be=e=>e.slice(0,7),yt=(e,t)=>{let[a,n]=e.split("-").map(Number),l=new Date(a,n-1+t,1);return`${l.getFullYear()}-${Ve(l.getMonth()+1)}`},Ma=e=>{let[t,a]=e.split("-").map(Number);return new Date(t,a-1,15).toLocaleDateString("fr-FR",{month:"long",year:"numeric"})},ge=e=>new Date(e+"T12:00"),J=e=>ge(e).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"}),Pa=(e=Date.now())=>{let t=new Date(e);return t.setDate(t.getDate()-(t.getDay()+6)%7),R(t.getTime())},ie=(e,t)=>`${String(e).replace(".",",")} ${t}${e>=2?"s":""}`,Se=e=>e<60?`${e} s`:e%60?`${Math.floor(e/60)} min ${e%60} s`:`${e/60} min`,Da={green:"OK",amber:"Beaucoup d'heures sup",red:"\xC0 faire r\xE9cup\xE9rer"};function Et(){let e=Date.now(),t=R(e),a=Pa(e),n=new Date(e),l=`${be(t)}-01`,i=new Date(n.getFullYear(),n.getMonth()-1,1),r=new Date(n.getFullYear(),n.getMonth(),0);return[{l:"Aujourd'hui",from:t,to:t},{l:"Cette semaine",from:a,to:t},{l:"Semaine derni\xE8re",from:R(ge(a).getTime()-7*De),to:R(ge(a).getTime()-De)},{l:"Ce mois",from:l,to:t},{l:"Mois dernier",from:R(i.getTime()),to:R(r.getTime())}]}function We({from:e,to:t,onChange:a,marks:n={},markLabel:l,onMonth:i,single:r,min:d,max:c,presetList:p}){let[o,b]=y(be(t||e||R())),[$,u]=y(!1);j(()=>i?.(o),[o]),j(()=>{let A=be(t||e||R());!$&&A!==o&&b(A)},[e,t]);let[g,v]=o.split("-").map(Number),h=new Date(g,v-1,1),x=new Date(g,v,0).getDate(),E=(h.getDay()+6)%7,_=R(),f=A=>{if(r)return a(A,A);if(!$||!e)return u(!0),a(A,A);u(!1),A<e?a(A,e):a(e,A)},H=[];for(let A=0;A<E;A++)H.push(s`<span></span>`);for(let A=1;A<=x;A++){let Q=`${o}-${Ve(A)}`,xt=e&&t&&Q>=e&&Q<=t,Ea=Q===e||Q===t,Ca=d&&Q<d||c&&Q>c,ee=n[Q];H.push(s`<button type="button" class=${`cal-d${xt?" in":""}${Ea?" edge":""}${Q===_?" today":""}`} disabled=${Ca}
      aria-pressed=${!!xt} aria-label=${J(Q)+(ee?` \xB7 ${l?l(ee):"activit\xE9"}`:"")} title=${ee&&l?l(ee):void 0} onClick=${()=>f(Q)}>
      ${A}${ee?s`<i class=${typeof ee=="object"&&ee.cls?ee.cls:""}></i>`:""}</button>`)}return s`<div class="cal card">
    <div class="cal-h">
      <button type="button" class="iconbtn" aria-label="Mois précédent" onClick=${()=>b(yt(o,-1))}><${m} n="back" /></button>
      <b>${Ma(o)}</b>
      <button type="button" class="iconbtn" style="transform:scaleX(-1)" aria-label="Mois suivant" onClick=${()=>b(yt(o,1))}><${m} n="back" /></button>
    </div>
    <div class="cal-g cal-w">${["L","M","M","J","V","S","D"].map(A=>s`<span>${A}</span>`)}</div>
    <div class="cal-g">${H}</div>
    ${!r&&s`<div class="s" style="text-align:center;margin-top:8px">${$?"Touchez le dernier jour de la p\xE9riode":e&&t?e===t?J(e):`Du ${J(e)} au ${J(t)}`:"Touchez un jour, puis le dernier jour"}</div>`}
    ${p&&s`<div class="chips scroll" style="margin-top:10px">${p.map(A=>s`<button type="button" class=${`chip${A.from===e&&A.to===t?" on":""}`} onClick=${()=>{u(!1),a(A.from,A.to)}}>${A.l}</button>`)}</div>`}
  </div>`}function he({row:e,short:t}){return e?e.balance_ms<15*6e4?t?null:s`<span class="badge green">Pas d'heures sup</span>`:s`<span class=${`badge ${e.level}`} title=${Da[e.level]}>+${e.label} sup</span>`:null}function Sa({data:e}){if(!e)return null;let t=e.rows.filter(a=>a.balance_ms>=15*6e4);return s`<div class="card flush">
    <div style="padding:16px 16px 6px"><h3>Heures supplémentaires</h3>
      <div class="s">Au-delà du contrat, semaine par semaine, moins les récupérations acceptées.</div>
      <div class="chips" style="margin-top:8px;gap:6px"><span class="badge green">Moins de ${e.warn_h} h</span><span class="badge amber">${e.warn_h} h et +</span><span class="badge red">${e.alert_h} h et + : à faire récupérer</span></div></div>
    ${t.length?t.map(a=>s`<div class=${`row ot-${a.level}`}>
        <${z} name=${a.name} small /><div class="grow"><div class="t">${a.name}</div>
        <div class="s">${L(a.worked_ms)} travaillées · contrat ${String(a.contract_h).replace(".",",")} h/sem.${a.recup_ms?` \xB7 ${L(a.recup_ms)} r\xE9cup\xE9r\xE9es`:""}</div></div>
        <${he} row=${a} /></div>`):s`<div class="empty" style="padding:12px">Personne n'a d'heures sup sur la période.</div>`}
  </div>`}function Ct(){let e=Et(),[t,a]=y({from:e[1].from,to:e[1].to}),[n,l]=y(be(t.to)),i=`from=${t.from}&to=${t.to}`,{data:r,error:d,reload:c}=P(`/punches?${i}`),{data:p}=P(`/overtime?${i}`),{data:o}=P(`/punches/days?scope=team&month=${n}`),b={};for(let u of r||[])(b[u.name]||=[]).push(u);let $=Object.fromEntries((p?.rows||[]).map(u=>[u.name,u]));return s`
    <${D} title="Heures validées" kicker="Pointage" backTo="/menu" />
    <${We} from=${t.from} to=${t.to} onChange=${(u,g)=>a({from:u,to:g})} onMonth=${l}
      marks=${o?.days||{}} markLabel=${u=>`${L(u)} valid\xE9es`} presetList=${e} />
    <div class="split" style="margin:14px 0">
      <a class="btn small" href=${`/api/punches/export.csv?${i}`}><${m} n="download" s=${18} />CSV</a>
      <a class="btn small" href=${`/print/hours?${i}`} target="_blank" rel="noopener"><${m} n="file" s=${18} />PDF</a></div>
    <${Sa} data=${p} />
    ${r?r.length?Object.entries(b).map(([u,g])=>s`<div class=${`card flush ot-card ot-${$[u]?.level||"none"}`}>
          <div class="row"><${z} name=${u} small /><div class="grow"><div class="t">${u}</div><div class="s">${g[0].post||""}</div></div>
            <div style="text-align:right"><b>${L(g.reduce((v,h)=>v+h.duration,0))}</b><div><${he} row=${$[u]} short /></div></div></div>
          <details open=${g.length<=5}><summary class="row s" style="cursor:pointer;min-height:40px">${ie(g.length,"jour")} · voir le détail</summary>
          ${g.map(v=>s`<div class="row"><div class="grow"><div class="s">${N(v.in_at)} · ${M(v.in_at)} → ${M(v.out_at)} · pause ${v.break_min} min</div>
            ${v.corrections.map(h=>s`<div class="s brand">Corrigé : ${h.reason} (${h.by})</div>`)}</div><span>${L(v.duration)}</span></div>`)}
          </details>
        </div>`):s`<div class="card empty">Aucune heure validée sur la période.</div>`:d?s`<${q} error=${d} reload=${c} />`:s`<${I} />`}`}var kt={validated:["green","Valid\xE9e"],pending:["amber","\xC0 valider"],open:["blue","En cours"]};function Mt(){let e=Et(),[t,a]=y({from:e[1].from,to:e[1].to}),[n,l]=y(be(t.to)),{data:i,error:r,reload:d}=P(`/punches/mine?from=${t.from}&to=${t.to}`),{data:c}=P(`/punches/days?month=${n}`),p=i?.overtime_month;return s`
    <${D} title="Mes heures" backTo="/moi" sub="Touchez un jour ou une période sur le calendrier" />
    ${p&&p.balance_ms>=15*6e4&&s`<div class=${`card ${p.level==="red"?"redbg":p.level==="amber"?"amberbg":"greenbg"}`} style="display:flex;gap:12px;align-items:center">
      <div class="grow"><div class="kicker">Ce mois-ci</div><div class="t">+${p.label} d'heures sup</div>
        <div class="s">Contrat ${String(p.contract_h).replace(".",",")} h/semaine${p.recup_ms?` \xB7 ${L(p.recup_ms)} d\xE9j\xE0 r\xE9cup\xE9r\xE9es`:""}</div></div>
      <a class="btn small" href="#/conges?type=recup">Demander une récup</a></div>`}
    <${We} from=${t.from} to=${t.to} onChange=${(o,b)=>a({from:o,to:b})} onMonth=${l}
      marks=${c?.days||{}} markLabel=${o=>`${L(o)} travaill\xE9es`} presetList=${e} />
    ${i?s`<div class="card flush">
        <div class="row"><div class="grow t">${t.from===t.to?J(t.from):`Du ${J(t.from)} au ${J(t.to)}`}</div><b>${L(i.total)}</b></div>
        ${i.rows.length?i.rows.map(o=>s`<div class="row"><div class="grow"><div class="t" style="font-weight:600">${N(o.in_at)}</div>
            <div class="s">${M(o.in_at)} → ${o.out_at?M(o.out_at):"\u2026"}${o.break_min?` \xB7 pause ${o.break_min} min`:""}</div></div>
            <span class=${`badge ${kt[o.status]?.[0]||""}`}>${kt[o.status]?.[1]||o.status}</span><b style="margin-left:8px">${o.out_at?L(o.duration):""}</b></div>`):s`<div class="empty">Aucune heure sur cette période.</div>`}
      </div>`:r?s`<${q} error=${r} reload=${d} />`:s`<${I} />`}`}var Aa={pending:["amber","En attente"],approved:["green","Accept\xE9e"],refused:["red","Refus\xE9e"],cancelled:["","Annul\xE9e"]},Ta=(e,t,a)=>{let n=0;for(let l=ge(e).getTime();l<=ge(t).getTime();l+=De)new Date(l).getDay()!==0&&n++;return Math.max(0,n-(a?.5:0))},Ia=e=>e.start_date===e.end_date?`${J(e.start_date)}${e.half?e.half==="am"?" matin":" apr\xE8s-midi":""}`:`Du ${J(e.start_date)} au ${J(e.end_date)}`;function ja({types:e,onDone:t}){let a=re().get("type"),[n,l]=y({type:e[a]?a:"conges",start:"",end:"",half:"",note:""}),[i,r]=S(),d=o=>b=>l({...n,[o]:b}),c=n.start?Ta(n.start,n.end||n.start,n.half):0,p=async()=>{if(!n.start)return T("Choisissez les dates sur le calendrier",!0);await r(()=>k("/leaves",n),"Demande envoy\xE9e \xE0 votre manager")&&t()};return s`<div>
    <label class="lbl" style="margin-top:0">Type</label>
    <${O} options=${Object.entries(e).map(([o,b])=>({v:o,l:b}))} value=${n.type} onChange=${d("type")} />
    <label class="lbl">Dates</label>
    <${We} from=${n.start} to=${n.end} min=${R(Date.now()-30*De)} onChange=${(o,b)=>l({...n,start:o,end:b,half:o===b?n.half:""})} />
    ${n.start&&n.start===n.end&&s`<${K} value=${n.half} onChange=${d("half")} options=${[{v:"",l:"Journ\xE9e"},{v:"am",l:"Matin"},{v:"pm",l:"Apr\xE8s-midi"}]} />`}
    <label class="lbl">Message (facultatif)</label>
    <input class="input" maxlength="300" placeholder="Ex. : mariage, récup des heures de décembre…" value=${n.note} onInput=${o=>d("note")(o.target.value)} />
    <button class="btn brand block big" style="margin-top:16px" disabled=${i||!n.start} onClick=${p}>
      ${n.start?`Envoyer la demande \xB7 ${ie(c,"jour")}`:"Choisissez les dates"}</button>
    <div class="s" style="text-align:center;margin-top:6px">Jours ouvrables, du lundi au samedi</div>
  </div>`}function Ra({l:e,team:t,others:a,reload:n}){let[l,i]=S(),[r,d]=Aa[e.status]||["",e.status],c=w.me.member,p=async $=>{let u="";!$&&(u=prompt("Motif du refus (facultatif) :",""),u===null)||await i(()=>k(`/leaves/${e.id}/decide`,{approve:$,note:u}),$?"Demande accept\xE9e":"Demande refus\xE9e")&&n()},o=async()=>confirm("Annuler cette demande ?")&&await i(()=>k(`/leaves/${e.id}/cancel`),"Demande annul\xE9e")&&n(),b=["pending","approved"].includes(e.status)&&(e.member_id===c.id?e.status==="pending"||e.start_date>R():t);return s`<div class="card">
    <div style="display:flex;gap:10px;align-items:flex-start">
      ${t&&s`<${z} name=${e.name} small />`}
      <div class="grow">
        ${t&&s`<div class="t">${e.name}</div>`}
        <div class=${t?"s":"t"}>${e.type_label} · ${ie(e.days,"jour")}</div>
        <div class="s">${Ia(e)}</div>
        ${e.note&&s`<div class="s" style="margin-top:4px">« ${e.note} »</div>`}
        ${a>0&&e.status==="pending"&&s`<div class="s brand" style="margin-top:4px">⚠ ${ie(a,"autre personne")} absente${a>1?"s":""} sur ces dates</div>`}
        ${e.status!=="pending"&&e.decided_name&&s`<div class="s" style="margin-top:4px">${d} par ${e.decided_name}${e.decision_note?` : ${e.decision_note}`:""}</div>`}
      </div>
      <span class=${`badge ${r}`}>${d}</span>
    </div>
    ${t&&e.status==="pending"&&(e.member_id!==c.id||c.role==="owner")&&s`<div class="split" style="margin-top:12px">
      <button class="btn redo" disabled=${l} onClick=${()=>p(!1)}>Refuser</button>
      <button class="btn green" disabled=${l} onClick=${()=>p(!0)}><${m} n="check" />Accepter</button></div>`}
    ${b&&!(t&&e.status==="pending")&&s`<div style="text-align:right;margin-top:8px"><button class="link red" disabled=${l} onClick=${o}>Annuler la demande</button></div>`}
  </div>`}function Pt(){let e=F(w.me),[t,a]=y(e?"team":"mine"),[n,l]=y(!!re().get("type")),{data:i,error:r,reload:d}=P(`/leaves?scope=${t}`);if(!i)return r?s`<${q} error=${r} reload=${d} />`:s`<${I} />`;let c=i.items,p=v=>c.filter(h=>h.id!==v.id&&h.member_id!==v.member_id&&["approved","pending"].includes(h.status)&&h.start_date<=v.end_date&&h.end_date>=v.start_date).length,o=R(),b=c.filter(v=>v.status==="pending"),$=c.filter(v=>v.status==="approved"&&v.end_date>=o),u=c.filter(v=>!b.includes(v)&&!$.includes(v)),g=(v,h,x)=>s`<label class="lbl">${v}${h.length?` \xB7 ${h.length}`:""}</label>
    ${h.length?h.map(E=>s`<${Ra} key=${E.id} l=${E} team=${i.team} others=${i.team?p(E):0} reload=${d} />`):s`<div class="card empty">${x}</div>`}`;return s`
    <${D} title="Congés" backTo=${e?"/menu":"/moi"} sub=${i.team?"Demandes de l'\xE9quipe":`${ie(i.taken_year,"jour")} de cong\xE9s pay\xE9s d\xE9j\xE0 pris cette ann\xE9e`}
      right=${s`<button class="iconbtn dark" aria-label="Nouvelle demande" onClick=${()=>l(!0)}><${m} n="plus" /></button>`} />
    ${e&&s`<${K} value=${t} onChange=${a} options=${[{v:"team",l:"\xC9quipe"},{v:"mine",l:"Mes demandes"}]} />`}
    ${i.team?s`${g("\xC0 traiter",b,"Aucune demande en attente.")}${g("\xC0 venir",$,"Aucune absence pr\xE9vue.")}
        ${u.length>0&&g("Pass\xE9es et refus\xE9es",u,"")}`:s`<button class="btn brand block big" onClick=${()=>l(!0)}><${m} n="plus" />Demander des congés</button>
        ${g("Mes demandes",c,"Aucune demande pour l'instant.")}`}
    ${n&&s`<${Y} onClose=${()=>l(!1)}><h3 style="margin-bottom:12px">Nouvelle demande</h3>
      <${ja} types=${i.types} onDone=${()=>{l(!1),t==="mine"?d():a("mine")}} /><//>`}`}var wt=["\u{1F947}","\u{1F948}","\u{1F949}"],Dt=e=>e===1?"1er":`${e}e`;function St({level:e,lifetime:t}){if(!e.next)return s`<div class="s">Niveau maximum atteint 👑</div>`;let a=(t-e.from)/(e.next-e.from);return s`<div style="margin-top:8px"><${oe} pct=${Math.min(1,a)} />
    <div class="s" style="margin-top:4px">Encore ${ie(e.next-t,"point")} pour devenir ${e.next_name}</div></div>`}function qa({p:e}){return e?s`<a class="card points-card" href="#/classement" style="display:block;text-decoration:none">
    <div style="display:flex;gap:12px;align-items:center">
      <div class="tile amber"><${m} n="trophy" /></div>
      <div class="grow"><div class="t">${ie(e.points,"point")} ce mois</div>
        <div class="s">${e.rank?`${Dt(e.rank)} sur ${e.of}`:"Pas encore class\xE9"} · Niveau ${e.level.n} · ${e.level.name}</div></div>
      <${m} n="chev" /></div>
    <${St} level=${e.level} lifetime=${e.lifetime} />
  </a>`:null}function At(){let[e,t]=y(null),{data:a,error:n,reload:l}=P(`/points${e?`?month=${e}`:""}`,{poll:3e4});if(!a)return n?s`<${q} error=${n} reload=${l} />`:s`<${I} />`;let i=F(w.me)?"/menu":"/moi";if(!a.enabled)return s`<${D} title="Classement" backTo=${i} /><div class="card empty">Les points sont désactivés dans les réglages.</div>`;let r=a.ranking.slice(0,3).filter(c=>c.points>0),d=w.me.member;return s`
    <${D} title="Classement" backTo=${i} sub="1 tâche faite = 1 point" />
    <div class="cal-h card" style="margin-bottom:12px">
      <button class="iconbtn" aria-label="Mois précédent" onClick=${()=>t(a.prev)}><${m} n="back" /></button>
      <b style="text-transform:capitalize">${a.label}</b>
      <button class="iconbtn" style="transform:scaleX(-1)" aria-label="Mois suivant" disabled=${!a.next} onClick=${()=>t(a.next)}><${m} n="back" /></button>
    </div>
    ${["employee","extra"].includes(d.role)&&s`<div class="card dark">
      <div class="kicker" style="color:inherit;opacity:.7">${a.current?"Mon mois":a.label}</div>
      <div style="display:flex;align-items:baseline;gap:10px"><b style="font-size:40px">${a.me.points}</b><span>point${a.me.points>1?"s":""}${a.me.rank?` \xB7 ${Dt(a.me.rank)} sur ${a.me.of}`:""}</span></div>
      <div class="t">Niveau ${a.me.level.n} · ${a.me.level.name}</div>
      <${St} level=${a.me.level} lifetime=${a.me.lifetime} />
    </div>`}
    ${r.length>0&&s`<div class="podium">${[1,0,2].map(c=>r[c]&&s`<div class=${`pod pod${c+1}`}>
      <div style="font-size:28px">${wt[c]}</div><${z} name=${r[c].name} small /><div class="t">${r[c].name.split(" ")[0]}</div><div class="s">${r[c].points} pts</div><div class="bar"></div></div>`)}</div>`}
    <div class="card flush">${a.ranking.length?a.ranking.map(c=>s`<div class=${`row${c.id===d.id?" cream":""}`}>
        <b style="width:34px;text-align:center">${c.rank<=3&&c.points>0?wt[c.rank-1]:c.rank}</b>
        <${z} name=${c.name} small /><div class="grow"><div class="t">${c.name}${c.id===d.id?" (moi)":""}</div><div class="s">Niv. ${c.level.n} · ${c.level.name}${c.post?` \xB7 ${c.post}`:""}</div></div>
        <b>${c.points}</b></div>`):s`<div class="empty">Personne n'a encore de points ce mois-ci.</div>`}</div>
    ${a.winners.length>0&&s`<label class="lbl">Gagnants des mois précédents</label><div class="card flush">${a.winners.map(c=>s`<div class="row"><span style="font-size:22px">🏆</span><div class="grow"><div class="t" style="text-transform:capitalize">${c.label}</div><div class="s">${c.name}${c.me?" (moi)":""}</div></div><b>${c.points} pts</b></div>`)}</div>`}
    <details class="card" style="margin-top:12px"><summary class="t" style="cursor:pointer">Les niveaux</summary>
      ${a.levels.map(c=>s`<div class="row" style="padding:8px 0"><div class="grow">${c.n}. ${c.name}</div><span class="s">${c.from} pts</span></div>`)}
      <div class="s" style="margin-top:8px">Le niveau dépend de tous vos points depuis votre arrivée. Le classement repart à zéro chaque mois ; le gagnant est annoncé le 1er.</div>
    </details>`}function Tt({data:e}){let t=F(w.me),a=(e.overtime||[]).filter(l=>l.level==="red"),n=(e.overtime||[]).filter(l=>l.level==="amber");return s`
    ${t&&e.leaves_pending>0&&s`<a class="card amberbg" href="#/conges" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <${m} n="sun" /><b style="flex:1">${e.leaves_pending} demande${e.leaves_pending>1?"s":""} de congés à traiter</b><${m} n="chev" /></a>`}
    ${t&&a.length+n.length>0&&te(w.me)&&s`<a class=${`card ${a.length?"redbg":"amberbg"}`} href="#/heures" style="display:block;text-decoration:none">
      <div style="display:flex;gap:12px;align-items:center"><${m} n="clock" /><b style="flex:1">${a.length?`${a.length} personne${a.length>1?"s":""} \xE0 faire r\xE9cup\xE9rer`:"Heures sup \xE0 surveiller"}</b><${m} n="chev" /></div>
      <div class="chips" style="margin-top:8px;gap:6px">${[...a,...n].map(l=>s`<span class=${`badge ${l.level}`}>${l.name.split(" ")[0]} +${l.label}</span>`)}</div></a>`}
    ${e.points&&s`<${qa} p=${e.points} />`}
    ${e.away_today?.length>0&&s`<div class="s" style="margin:4px 2px 10px"><${m} n="sun" s=${14} /> Absent${e.away_today.length>1?"s":""} aujourd'hui : ${e.away_today.map(l=>`${l.name} (${l.type.toLowerCase()})`).join(", ")}</div>`}`}var Oe=new WeakMap;function It(e){if(!e?.pace?.on||!e.pace.ref)return null;Oe.has(e)||Oe.set(e,(e.now||Date.now())-Date.now());let t=Date.now()+Oe.get(e);return{...e.pace,now:t,readyAt:a=>e.pace.ref+Math.max(a.min_sec||0,e.pace.default_sec)*1e3}}function Ge(e,t){let a=It(e);if(!a||t.done_at)return!1;let n=Math.ceil((a.readyAt(t)-a.now)/1e3);return n<=0?!1:(T(`Pas si vite ! \xAB ${t.title} \xBB prend au moins ${Se(Math.max(t.min_sec||0,a.default_sec))}. Encore ${Se(n)}.`,!0),!0)}function jt({data:e}){let[,t]=y(0),a=It(e),n=(e?.items||[]).filter(r=>!r.done_at),l=a&&n.length?Math.min(...n.map(a.readyAt)):0,i=a?Math.ceil((l-a.now)/1e3):0;return j(()=>{if(i<=0)return;let r=setTimeout(()=>t(d=>d+1),1e3);return()=>clearTimeout(r)}),!a||!n.length?null:s`<div class=${`pace ${i>0?"wait":"ok"}`} role="status">
    <${m} n="clock" s=${18} />${i>0?s`Prochaine tâche cochable dans <b>${Math.floor(i/60)}:${Ve(i%60)}</b>`:"Prenez le temps de bien faire chaque point"}</div>`}var Rt=(e,t)=>e.min_sec>(t?.pace?.default_sec||0)&&e.min_sec>=60?` \xB7 \u2248 ${Se(e.min_sec)}`:"",qt=[0,30,60,120,300,600,900,1800],Bt=e=>e?Se(e):"Dur\xE9e",Ht=e=>e?.done&&e.points!=null&&T(`+1 point \u2B50 \xB7 ${e.points} ce mois`);function ae(e,t){for(var a in t)e[a]=t[a];return e}function Kt(e){var t=e.parentNode;t&&t.removeChild(e)}function Xt(e,t,a){var n,l,i,r={};for(i in t)i=="key"?n=t[i]:i=="ref"?l=t[i]:r[i]=t[i];if(arguments.length>2&&(r.children=arguments.length>3?Fe.call(arguments,2):a),typeof e=="function"&&e.defaultProps!=null)for(i in e.defaultProps)r[i]===void 0&&(r[i]=e.defaultProps[i]);return Te(e,r,n,l,null)}function Te(e,t,a,n,l){var i={type:e,props:t,key:a,ref:n,__k:null,__:null,__b:0,__e:null,__d:void 0,__c:null,__h:null,constructor:void 0,__v:l??++oa};return C.vnode!=null&&C.vnode(i),i}function Ne(e){return e.children}function Ie(e,t){this.props=e,this.context=t}function ue(e,t){if(t==null)return e.__?ue(e.__,e.__.__k.indexOf(e)+1):null;for(var a;t<e.__k.length;t++)if((a=e.__k[t])!=null&&a.__e!=null)return a.__e;return typeof e.type=="function"?ue(e):null}function Yt(e){var t,a;if((e=e.__)!=null&&e.__c!=null){for(e.__e=e.__c.base=null,t=0;t<e.__k.length;t++)if((a=e.__k[t])!=null&&a.__e!=null){e.__e=e.__c.base=a.__e;break}return Yt(e)}}function Lt(e){(!e.__d&&(e.__d=!0)&&_e.push(e)&&!qe.__r++||Ut!==C.debounceRendering)&&((Ut=C.debounceRendering)||da)(qe)}function qe(){for(var e;qe.__r=_e.length;)e=_e.sort(function(t,a){return t.__v.__b-a.__v.__b}),_e=[],e.some(function(t){var a,n,l,i,r,d;t.__d&&(r=(i=(a=t).__v).__e,(d=a.__P)&&(n=[],(l=ae({},i)).__v=i.__v+1,pt(d,i,l,a.__n,d.ownerSVGElement!==void 0,i.__h!=null?[r]:null,n,r??ue(i),i.__h),aa(n,i),i.__e!=r&&Yt(i)))})}function Zt(e,t,a,n,l,i,r,d,c,p){var o,b,$,u,g,v,h,x=n&&n.__k||mt,E=x.length;for(a.__k=[],o=0;o<t.length;o++)if((u=a.__k[o]=(u=t[o])==null||typeof u=="boolean"?null:typeof u=="string"||typeof u=="number"||typeof u=="bigint"?Te(null,u,null,null,u):Array.isArray(u)?Te(Ne,{children:u},null,null,null):u.__b>0?Te(u.type,u.props,u.key,null,u.__v):u)!=null){if(u.__=a,u.__b=a.__b+1,($=x[o])===null||$&&u.key==$.key&&u.type===$.type)x[o]=void 0;else for(b=0;b<E;b++){if(($=x[b])&&u.key==$.key&&u.type===$.type){x[b]=void 0;break}$=null}pt(e,u,$=$||ke,l,i,r,d,c,p),g=u.__e,(b=u.ref)&&$.ref!=b&&(h||(h=[]),$.ref&&h.push($.ref,null,u),h.push(b,u.__c||g,u)),g!=null?(v==null&&(v=g),typeof u.type=="function"&&u.__k!=null&&u.__k===$.__k?u.__d=c=ea(u,c,e):c=ta(e,u,$,x,g,c),p||a.type!=="option"?typeof a.type=="function"&&(a.__d=c):e.value=""):c&&$.__e==c&&c.parentNode!=e&&(c=ue($))}for(a.__e=v,o=E;o--;)x[o]!=null&&(typeof a.type=="function"&&x[o].__e!=null&&x[o].__e==a.__d&&(a.__d=ue(n,o+1)),na(x[o],x[o]));if(h)for(o=0;o<h.length;o++)sa(h[o],h[++o],h[++o])}function ea(e,t,a){var n,l;for(n=0;n<e.__k.length;n++)(l=e.__k[n])&&(l.__=e,t=typeof l.type=="function"?ea(l,t,a):ta(a,l,l,e.__k,l.__e,t));return t}function ta(e,t,a,n,l,i){var r,d,c;if(t.__d!==void 0)r=t.__d,t.__d=void 0;else if(a==null||l!=i||l.parentNode==null)e:if(i==null||i.parentNode!==e)e.appendChild(l),r=null;else{for(d=i,c=0;(d=d.nextSibling)&&c<n.length;c+=2)if(d==l)break e;e.insertBefore(l,i),r=i}return r!==void 0?r:l.nextSibling}function zt(e,t,a){t[0]==="-"?e.setProperty(t,a):e[t]=a==null?"":typeof a!="number"||ca.test(t)?a:a+"px"}function Ae(e,t,a,n,l){var i;e:if(t==="style")if(typeof a=="string")e.style.cssText=a;else{if(typeof n=="string"&&(e.style.cssText=n=""),n)for(t in n)a&&t in a||zt(e.style,t,"");if(a)for(t in a)n&&a[t]===n[t]||zt(e.style,t,a[t])}else if(t[0]==="o"&&t[1]==="n")i=t!==(t=t.replace(/Capture$/,"")),t=t.toLowerCase()in e?t.toLowerCase().slice(2):t.slice(2),e.l||(e.l={}),e.l[t+i]=a,a?n||e.addEventListener(t,i?Ft:Nt,i):e.removeEventListener(t,i?Ft:Nt,i);else if(t!=="dangerouslySetInnerHTML"){if(l)t=t.replace(/xlink[H:h]/,"h").replace(/sName$/,"s");else if(t!=="href"&&t!=="list"&&t!=="form"&&t!=="tabIndex"&&t!=="download"&&t in e)try{e[t]=a??"";break e}catch{}typeof a=="function"||(a!=null&&(a!==!1||t[0]==="a"&&t[1]==="r")?e.setAttribute(t,a):e.removeAttribute(t))}}function Nt(e){this.l[e.type+!1](C.event?C.event(e):e)}function Ft(e){this.l[e.type+!0](C.event?C.event(e):e)}function pt(e,t,a,n,l,i,r,d,c){var p,o,b,$,u,g,v,h,x,E,_,f=t.type;if(t.constructor!==void 0)return null;a.__h!=null&&(c=a.__h,d=t.__e=a.__e,t.__h=null,i=[d]),(p=C.__b)&&p(t);try{e:if(typeof f=="function"){if(h=t.props,x=(p=f.contextType)&&n[p.__c],E=p?x?x.props.value:p.__:n,a.__c?v=(o=t.__c=a.__c).__=o.__E:("prototype"in f&&f.prototype.render?t.__c=o=new f(h,E):(t.__c=o=new Ie(h,E),o.constructor=f,o.render=Ha),x&&x.sub(o),o.props=h,o.state||(o.state={}),o.context=E,o.__n=n,b=o.__d=!0,o.__h=[]),o.__s==null&&(o.__s=o.state),f.getDerivedStateFromProps!=null&&(o.__s==o.state&&(o.__s=ae({},o.__s)),ae(o.__s,f.getDerivedStateFromProps(h,o.__s))),$=o.props,u=o.state,b)f.getDerivedStateFromProps==null&&o.componentWillMount!=null&&o.componentWillMount(),o.componentDidMount!=null&&o.__h.push(o.componentDidMount);else{if(f.getDerivedStateFromProps==null&&h!==$&&o.componentWillReceiveProps!=null&&o.componentWillReceiveProps(h,E),!o.__e&&o.shouldComponentUpdate!=null&&o.shouldComponentUpdate(h,o.__s,E)===!1||t.__v===a.__v){o.props=h,o.state=o.__s,t.__v!==a.__v&&(o.__d=!1),o.__v=t,t.__e=a.__e,t.__k=a.__k,t.__k.forEach(function(H){H&&(H.__=t)}),o.__h.length&&r.push(o);break e}o.componentWillUpdate!=null&&o.componentWillUpdate(h,o.__s,E),o.componentDidUpdate!=null&&o.__h.push(function(){o.componentDidUpdate($,u,g)})}o.context=E,o.props=h,o.state=o.__s,(p=C.__r)&&p(t),o.__d=!1,o.__v=t,o.__P=e,p=o.render(o.props,o.state,o.context),o.state=o.__s,o.getChildContext!=null&&(n=ae(ae({},n),o.getChildContext())),b||o.getSnapshotBeforeUpdate==null||(g=o.getSnapshotBeforeUpdate($,u)),_=p!=null&&p.type===Ne&&p.key==null?p.props.children:p,Zt(e,Array.isArray(_)?_:[_],t,a,n,l,i,r,d,c),o.base=t.__e,t.__h=null,o.__h.length&&r.push(o),v&&(o.__E=o.__=null),o.__e=!1}else i==null&&t.__v===a.__v?(t.__k=a.__k,t.__e=a.__e):t.__e=Ba(a.__e,t,a,n,l,i,r,c);(p=C.diffed)&&p(t)}catch(H){t.__v=null,(c||i!=null)&&(t.__e=d,t.__h=!!c,i[i.indexOf(d)]=null),C.__e(H,t,a)}}function aa(e,t){C.__c&&C.__c(t,e),e.some(function(a){try{e=a.__h,a.__h=[],e.some(function(n){n.call(a)})}catch(n){C.__e(n,a.__v)}})}function Ba(e,t,a,n,l,i,r,d){var c,p,o,b=a.props,$=t.props,u=t.type,g=0;if(u==="svg"&&(l=!0),i!=null){for(;g<i.length;g++)if((c=i[g])&&(c===e||(u?c.localName==u:c.nodeType==3))){e=c,i[g]=null;break}}if(e==null){if(u===null)return document.createTextNode($);e=l?document.createElementNS("http://www.w3.org/2000/svg",u):document.createElement(u,$.is&&$),i=null,d=!1}if(u===null)b===$||d&&e.data===$||(e.data=$);else{if(i=i&&Fe.call(e.childNodes),p=(b=a.props||ke).dangerouslySetInnerHTML,o=$.dangerouslySetInnerHTML,!d){if(i!=null)for(b={},g=0;g<e.attributes.length;g++)b[e.attributes[g].name]=e.attributes[g].value;(o||p)&&(o&&(p&&o.__html==p.__html||o.__html===e.innerHTML)||(e.innerHTML=o&&o.__html||""))}if((function(v,h,x,E,_){var f;for(f in x)f==="children"||f==="key"||f in h||Ae(v,f,null,x[f],E);for(f in h)_&&typeof h[f]!="function"||f==="children"||f==="key"||f==="value"||f==="checked"||x[f]===h[f]||Ae(v,f,h[f],x[f],E)})(e,$,b,l,d),o)t.__k=[];else if(g=t.props.children,Zt(e,Array.isArray(g)?g:[g],t,a,n,l&&u!=="foreignObject",i,r,i?i[0]:a.__k&&ue(a,0),d),i!=null)for(g=i.length;g--;)i[g]!=null&&Kt(i[g]);d||("value"in $&&(g=$.value)!==void 0&&(g!==e.value||u==="progress"&&!g)&&Ae(e,"value",g,b.value,!1),"checked"in $&&(g=$.checked)!==void 0&&g!==e.checked&&Ae(e,"checked",g,b.checked,!1))}return e}function sa(e,t,a){try{typeof e=="function"?e(t):e.current=t}catch(n){C.__e(n,a)}}function na(e,t,a){var n,l;if(C.unmount&&C.unmount(e),(n=e.ref)&&(n.current&&n.current!==e.__e||sa(n,null,t)),(n=e.__c)!=null){if(n.componentWillUnmount)try{n.componentWillUnmount()}catch(i){C.__e(i,t)}n.base=n.__P=null}if(n=e.__k)for(l=0;l<n.length;l++)n[l]&&na(n[l],t,typeof e.type!="function");a||e.__e==null||Kt(e.__e),e.__e=e.__d=void 0}function Ha(e,t,a){return this.constructor(e,a)}function La(e,t,a){var n,l,i;C.__&&C.__(e,t),l=(n=typeof a=="function")?null:a&&a.__k||t.__k,i=[],pt(t,e=(!n&&a||t).__k=Xt(Ne,null,[e]),l||ke,ke,t.ownerSVGElement!==void 0,!n&&a?[a]:l?null:t.firstChild?Fe.call(t.childNodes):null,i,!n&&a?a:l?l.__e:t.firstChild,n),aa(i,e)}function $t(e,t){C.__h&&C.__h(W,e,pe||t),pe=0;var a=W.__H||(W.__H={__:[],__h:[]});return e>=a.__.length&&a.__.push({}),a.__[e]}function y(e){return pe=1,za(ra,e)}function za(e,t,a){var n=$t(Ue++,2);return n.t=e,n.__c||(n.__=[a?a(t):ra(void 0,t),function(l){var i=n.t(n.__[0],l);n.__[0]!==i&&(n.__=[i,n.__[1]],n.__c.setState({}))}],n.__c=W),n.__}function j(e,t){var a=$t(Ue++,3);!C.__s&&la(a.__H,t)&&(a.__=e,a.__H=t,W.__H.__h.push(a))}function vt(e){return pe=5,ia(function(){return{current:e}},[])}function ia(e,t){var a=$t(Ue++,7);return la(a.__H,t)&&(a.__=e(),a.__H=t,a.__h=e),a.__}function Na(e,t){return pe=8,ia(function(){return e},t)}function Fa(){Be.forEach(function(e){if(e.__P)try{e.__H.__h.forEach(je),e.__H.__h.forEach(Xe),e.__H.__h=[]}catch(t){e.__H.__h=[],C.__e(t,e.__v)}}),Be=[]}function je(e){var t=W;typeof e.__c=="function"&&e.__c(),W=t}function Xe(e){var t=W;e.__c=e.__(),W=t}function la(e,t){return!e||e.length!==t.length||t.some(function(a,n){return a!==e[n]})}function ra(e,t){return typeof t=="function"?t(e):t}var Fe,C,oa,_e,da,Ut,Ua,ke,mt,ca,Ue,W,Ot,pe,Be,Ye,Ze,et,tt,at,st,Qe,Je,s;ke={},mt=[],ca=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i;Fe=mt.slice,C={__e:function(e,t){for(var a,n,l;t=t.__;)if((a=t.__c)&&!a.__)try{if((n=a.constructor)&&n.getDerivedStateFromError!=null&&(a.setState(n.getDerivedStateFromError(e)),l=a.__d),a.componentDidCatch!=null&&(a.componentDidCatch(e),l=a.__d),l)return a.__E=a}catch(i){e=i}throw e}},oa=0,Ie.prototype.setState=function(e,t){var a;a=this.__s!=null&&this.__s!==this.state?this.__s:this.__s=ae({},this.state),typeof e=="function"&&(e=e(ae({},a),this.props)),e&&ae(a,e),e!=null&&this.__v&&(t&&this.__h.push(t),Lt(this))},Ie.prototype.forceUpdate=function(e){this.__v&&(this.__e=!0,e&&this.__h.push(e),Lt(this))},Ie.prototype.render=Ne,_e=[],da=typeof Promise=="function"?Promise.prototype.then.bind(Promise.resolve()):setTimeout,qe.__r=0,Ua=0;pe=0,Be=[],Ye=C.__b,Ze=C.__r,et=C.diffed,tt=C.__c,at=C.unmount;C.__b=function(e){W=null,Ye&&Ye(e)},C.__r=function(e){Ze&&Ze(e),Ue=0;var t=(W=e.__c).__H;t&&(t.__h.forEach(je),t.__h.forEach(Xe),t.__h=[])},C.diffed=function(e){et&&et(e);var t=e.__c;t&&t.__H&&t.__H.__h.length&&(Be.push(t)!==1&&Ot===C.requestAnimationFrame||((Ot=C.requestAnimationFrame)||function(a){var n,l=function(){clearTimeout(i),st&&cancelAnimationFrame(n),setTimeout(a)},i=setTimeout(l,100);st&&(n=requestAnimationFrame(l))})(Fa)),W=void 0},C.__c=function(e,t){t.some(function(a){try{a.__h.forEach(je),a.__h=a.__h.filter(function(n){return!n.__||Xe(n)})}catch(n){t.some(function(l){l.__h&&(l.__h=[])}),t=[],C.__e(n,a.__v)}}),tt&&tt(e,t)},C.unmount=function(e){at&&at(e);var t=e.__c;if(t&&t.__H)try{t.__H.__.forEach(je)}catch(a){C.__e(a,t.__v)}};st=typeof requestAnimationFrame=="function";Qe=function(e,t,a,n){var l;t[0]=0;for(var i=1;i<t.length;i++){var r=t[i++],d=t[i]?(t[0]|=r?1:2,a[t[i++]]):t[++i];r===3?n[0]=d:r===4?n[1]=Object.assign(n[1]||{},d):r===5?(n[1]=n[1]||{})[t[++i]]=d:r===6?n[1][t[++i]]+=d+"":r?(l=e.apply(d,Qe(e,d,a,["",null])),n.push(l),d[0]?t[0]|=2:(t[i-2]=0,t[i]=l)):n.push(d)}return n},Je=new Map,s=function(e){var t=Je.get(this);return t||(t=new Map,Je.set(this,t)),(t=Qe(this,t.get(e)||(t.set(e,t=(function(a){for(var n,l,i=1,r="",d="",c=[0],p=function($){i===1&&($||(r=r.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?c.push(0,$,r):i===3&&($||r)?(c.push(3,$,r),i=2):i===2&&r==="..."&&$?c.push(4,$,0):i===2&&r&&!$?c.push(5,0,!0,r):i>=5&&((r||!$&&i===5)&&(c.push(i,0,r,l),i=6),$&&(c.push(i,$,0,l),i=6)),r=""},o=0;o<a.length;o++){o&&(i===1&&p(),p(o));for(var b=0;b<a[o].length;b++)n=a[o][b],i===1?n==="<"?(p(),c=[c],i=3):r+=n:i===4?r==="--"&&n===">"?(i=1,r=""):r=n+r[0]:d?n===d?d="":r+=n:n==='"'||n==="'"?d=n:n===">"?(p(),i=1):i&&(n==="="?(i=5,l=r,r=""):n==="/"&&(i<5||a[o][b+1]===">")?(p(),i===3&&(c=c[0]),i=c,(c=c[0]).push(2,0,i),i=0):n===" "||n==="	"||n===`
`||n==="\r"?(p(),i=2):r+=n),i===3&&r==="!--"&&(i=4,c=c[0])}return p(),c})(e)),t),arguments,[])).length>1?t:t[0]}.bind(Xt);function se(e){Object.assign(w,e),He.forEach(t=>t())}function Oa(){let[,e]=y(0);return j(()=>{let t=()=>e(a=>a+1);return He.add(t),()=>He.delete(t)},[]),w}async function U(e,{method:t="GET",body:a}={}){let n={"X-Rush":"1"};a!==void 0&&(n["Content-Type"]="application/json"),w.actor&&w.actor.until>Date.now()&&(n["X-Actor"]=w.actor.token),Le&&(n["X-Demo-As"]=Le);let l=await fetch("/api"+e,{method:t,headers:n,body:a!==void 0?JSON.stringify(a):void 0}),i=await l.json().catch(()=>({}));if(!l.ok){let r=new Error(i.error||"Erreur r\xE9seau, r\xE9essayez");throw r.status=l.status,r.data=i,r}return i}function T(e,t=!1){it?.({msg:e,err:t}),clearTimeout(T.t),T.t=setTimeout(()=>it?.(null),t?4500:2500)}function de(){let[e,t]=y(null);return it=t,e&&s`<div class="toast ${e.err?"err":""}" role="status">${e.msg}</div>`}function Va(){let[e,t]=y(location.hash.slice(1)||"/");return j(()=>{let a=()=>{t(location.hash.slice(1)||"/"),window.scrollTo(0,0)};return addEventListener("hashchange",a),()=>removeEventListener("hashchange",a)},[]),e}function nt(e,t){let a=e.split("/"),n=t.split("?")[0].split("/");if(a.length!==n.length)return null;let l={};for(let i=0;i<a.length;i++)if(a[i].startsWith(":"))l[a[i].slice(1)]=decodeURIComponent(n[i]);else if(a[i]!==n[i])return null;return l}function P(e,{poll:t}={}){let[a,n]=y({data:null,error:null,loading:!0}),l=Na(()=>(e?U(e):Promise.resolve(null)).then(i=>n({data:i,error:null,loading:!1})).catch(i=>n(r=>({...r,error:i,loading:!1}))),[e]);return j(()=>{if(l(),!t||Le)return;let i=setInterval(()=>{document.hidden||l()},t);return()=>clearInterval(i)},[l]),{...a,reload:l}}function S(){let[e,t]=y(!1);return[e,async(a,n)=>{if(!e){t(!0);try{let l=await a();return n&&T(n),l??!0}catch(l){T(l.message,!0);return}finally{t(!1)}}}]}function Wa(e,t=1600){return new Promise((a,n)=>{if(e.type==="application/pdf"){if(e.size>10*1024*1024)return n(new Error("PDF trop lourd (10 Mo max)"));let r=new FileReader;r.onload=()=>a(r.result),r.onerror=()=>n(new Error("Fichier illisible")),r.readAsDataURL(e);return}let l=new Image,i=URL.createObjectURL(e);l.onload=()=>{let r=Math.min(1,t/Math.max(l.width,l.height)),d=document.createElement("canvas");d.width=Math.round(l.width*r),d.height=Math.round(l.height*r),d.getContext("2d").drawImage(l,0,0,d.width,d.height),URL.revokeObjectURL(i),a(d.toDataURL("image/jpeg",.8))},l.onerror=()=>n(new Error("Image illisible")),l.src=i})}function bt({accept:e="image/*",camera:t=!0}={}){return new Promise(a=>{let n=document.createElement("input");n.type="file",n.accept=e,t&&n.setAttribute("capture","environment"),n.onchange=async()=>{let l=n.files[0];if(!l)return a(null);try{a({dataUrl:await Wa(l),name:l.name})}catch(i){T(i.message,!0),a(null)}},n.click()})}async function Ga(){if(!("serviceWorker"in navigator)||!("PushManager"in window))throw new Error("Notifications indisponibles ici (sur iPhone : ajoutez d'abord Rushly \xE0 l'\xE9cran d'accueil)");if(await Notification.requestPermission()!=="granted")throw new Error("Notifications refus\xE9es dans le navigateur");let e=await(await navigator.serviceWorker.ready).pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:pa(w.me.vapid)});await k("/push/subscribe",{subscription:e.toJSON()})}function D({title:e,sub:t,kicker:a,backTo:n,close:l,right:i}){let r=n||l;return s`<div class="top">
    ${r&&s`<button class="iconbtn" aria-label=${l?"Fermer":"Retour"} onClick=${()=>xe(n||"/")}><${m} n=${l?"x":"back"} /></button>`}
    <div class="grow">
      ${a&&s`<div class="kicker">${a}</div>`}
      <h1 class=${r?"sm":""}>${e}</h1>
      ${t&&s`<div class="sub">${t}</div>`}
    </div>
    ${i}
  </div>`}function Qa({items:e,path:t}){return s`<nav class="nav"><div>${e.map(a=>{let n=a.to==="/"?t==="/":t.startsWith(a.to);return s`<a href=${"#"+a.to} class=${n?"on":""} aria-current=${n?"page":void 0}><${m} n=${a.icon} />${a.label}</a>`})}</div></nav>`}function Ja({done:e,total:t}){let a=t?e/t:0,n=2*Math.PI*19;return t&&e===t?s`<div class="tile" style="background:var(--green);color:#fff;border-radius:50%"><${m} n="check" w=${3} /></div>`:s`<div class="ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="none" style="stroke:var(--soft)" stroke-width="4"/>
    <circle cx="22" cy="22" r="19" fill="none" style="stroke:var(--green)" stroke-width="4" stroke-dasharray=${`${n*a} ${n}`} stroke-linecap="round"/></svg>${e}/${t}</div>`}function ua({value:e,onChange:t,label:a="Photo",required:n}){return e?s`<div style="position:relative"><img class="photo" src=${e} alt="Photo jointe" /><button class="iconbtn" style="position:absolute;top:8px;right:8px" aria-label="Retirer la photo" onClick=${()=>t(null)}><${m} n="x" /></button></div>`:s`<button type="button" class="btn block dashed" style=${n?"border-color:var(--brand);color:var(--brand)":""} onClick=${async()=>{let l=await bt();l&&t(l.dataUrl)}}><${m} n="camera" />${a}</button>`}var He,w,Le,k,X,it,B,xe,re,fe,M,$e,ve,N,me,R,lt,le,L,Ce,F,te,Z,pa,Vt,m,I,q,$a,gt,oe,O,K,va,V,Y,z,ne,ce;He=new Set,w={me:null,actor:null};Le=new URLSearchParams(location.search).get("as");k=(e,t={})=>U(e,{method:"POST",body:t}),X=async()=>se({me:await U("/me")});B=e=>{location.hash="#"+e},xe=(e="/")=>history.length>1?history.back():B(e);re=()=>new URLSearchParams(location.hash.split("?")[1]||"");fe=e=>String(e).padStart(2,"0"),M=e=>{let t=new Date(e);return`${t.getHours()}h${fe(t.getMinutes())}`},$e=e=>{let t=Math.round((Date.now()-e)/6e4);return t<1?"\xE0 l'instant":t<60?`il y a ${t} min`:M(e)},ve=e=>new Date(e).toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}),N=e=>new Date(e).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"}),me=e=>new Date(e+"T12:00"),R=(e=Date.now())=>{let t=new Date(e);return`${t.getFullYear()}-${fe(t.getMonth()+1)}-${fe(t.getDate())}`},lt=(e="")=>e.split(/\s+/).filter(Boolean).map(t=>t[0]).join("").slice(0,2).toUpperCase()||"?",le=e=>`${String(Math.round(e*10)/10).replace(".",",")} \xB0C`,L=e=>{let t=Math.max(0,Math.round(e/6e4));return`${Math.floor(t/60)}h${fe(t%60)}`},Ce=(e="")=>e.charAt(0).toUpperCase()+e.slice(1),F=e=>["owner","manager"].includes(e?.member?.role),te=e=>e?.est?.plan==="pro",Z={owner:"Propri\xE9taire",manager:"Manager",employee:"Employ\xE9",extra:"Extra",hr:"RH / Administratif"};pa=e=>{let t=atob((e+"=".repeat((4-e.length%4)%4)).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(t,a=>a.charCodeAt(0))};Vt={home:"M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",tasks:"M4 4h16v16H4z M8 12l3 3 5-6",alert:"M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z M12 9v4 M12 17h.01",swap:"M4 8h16 M16 4l4 4-4 4 M20 16H4 M8 12l-4 4 4 4",userplus:"M15 20c0-3-2.7-5-6-5s-6 2-6 5 M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M19 8v6 M16 11h6",plus:"M12 5v14 M5 12h14",minus:"M5 12h14",back:"M15 18l-6-6 6-6",chev:"M9 6l6 6-6 6",x:"M6 6l12 12 M18 6 6 18",check:"M5 12l5 5 9-10",camera:"M4 8h3l2-3h6l2 3h3v11H4z M12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",bell:"M6 16v-5a6 6 0 1 1 12 0v5l2 2H4z M10 21a2 2 0 0 0 4 0",send:"M22 2 11 13 M22 2l-7 20-4-9-9-4z",thermo:"M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0z",user:"M20 21c0-3.3-3.6-6-8-6s-8 2.7-8 6 M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z",users:"M16 21c0-2.8-2.7-5-6-5s-6 2.2-6 5 M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M21 21c0-2.4-1.5-4.3-3.6-4.8 M15.5 4.2a4 4 0 0 1 0 7.6",flame:"M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z",bar:"M5 3h14l-7 8z M12 11v9 M8 21h8",wrench:"M15 4a5 5 0 0 0-4.6 6.9L3 18.3 5.7 21l7.4-7.4A5 5 0 0 0 20 9l-3 3-3-3 3-3a5 5 0 0 0-2-2z",shield:"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",clock:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2",msg:"M4 4h16v12H8l-4 4z",download:"M12 4v11 M7 10l5 5 5-5 M5 20h14",calendar:"M4 6h16v15H4z M4 10h16 M8 3v4 M16 3v4",file:"M6 3h8l5 5v13H6z M14 3v5h5",box:"M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10",gear:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12 2v3 M12 19v3 M4.9 4.9l2.1 2.1 M17 17l2.1 2.1 M2 12h3 M19 12h3 M4.9 19.1 7 17 M17 7l2.1-2.1",card:"M3 6h18v12H3z M3 10h18",tablet:"M5 3h14v18H5z M11 18h2",sun:"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 1v2 M12 21v2 M4.2 4.2l1.4 1.4 M18.4 18.4l1.4 1.4 M1 12h2 M21 12h2 M4.2 19.8l1.4-1.4 M18.4 5.6l1.4-1.4",trophy:"M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M7 6H4v1a3 3 0 0 0 3 3 M17 6h3v1a3 3 0 0 1-3 3",star:"M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.2-.9z",lock:"M6 11h12v10H6z M8 11V8a4 4 0 0 1 8 0v3",info:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v6 M12 7.5v.5",trash:"M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14",bowl:"M3 11h18a9 9 0 0 1-18 0z M8 7c0-2 2-2 2-4 M13 7c0-2 2-2 2-4",ban:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M5.6 5.6l12.8 12.8",excl:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v6 M12 16.5v.5",logout:"M9 21H4V3h5 M16 17l5-5-5-5 M21 12H9",copy:"M8 8h12v12H8z M4 16V4h12",list:"M9 6h11 M9 12h11 M9 18h11 M4 6h.01 M4 12h.01 M4 18h.01"},m=({n:e,s:t=22,w:a=2,fill:n})=>s`<svg class="ic" viewBox="0 0 24 24" width=${t} height=${t} fill=${n?"currentColor":"none"} stroke="currentColor" stroke-width=${a} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Vt[e]} /></svg>`,I=()=>s`<div class="loading">Chargement…</div>`,q=({error:e,reload:t})=>s`<div class="card redbg"><b>${e.message}</b>${t&&s`<div style="margin-top:10px"><button class="btn small" onClick=${t}>Réessayer</button></div>`}</div>`;$a=()=>s`<a class="fab" href="#/signaler"><${m} n="alert" />Signaler</a>`,gt=({on:e,late:t,big:a,onClick:n,label:l})=>s`<button class="check ${a?"big":""} ${e?"on":""} ${t&&!e?"late":""}" aria-pressed=${!!e} aria-label=${l||"Cocher"} onClick=${n}>${e&&s`<${m} n="check" s=${a?24:18} w=${3} />`}</button>`;oe=({pct:e,orange:t})=>s`<div class="progress ${t?"orange":""}"><i style=${`width:${Math.round(e*100)}%`}></i></div>`,O=({options:e,value:t,onChange:a,brand:n,scroll:l})=>s`<div class="chips ${l?"scroll":""}">${e.map(i=>{let r=typeof i=="string"?i:i.v,d=typeof i=="string"?i:i.l;return s`<button type="button" class="chip ${t===r?"on":""} ${n?"brand":""}" aria-pressed=${t===r} onClick=${()=>a(r)}>${i.icon&&s`<${m} n=${i.icon} s=${18} />`}${d}</button>`})}</div>`,K=({options:e,value:t,onChange:a})=>s`<div class="seg" role="tablist">${e.map(n=>s`<button role="tab" class=${t===n.v?"on":""} aria-selected=${t===n.v} onClick=${()=>a(n.v)}>${n.l}</button>`)}</div>`;va=({id:e,alt:t="Photo"})=>e?s`<a href=${`/api/files/${e}`} target="_blank" rel="noopener"><img class="photo" src=${`/api/files/${e}`} alt=${t} loading="lazy" /></a>`:null,V=({children:e,hint:t})=>s`<div class="bottom"><div>${e}${t&&s`<div class="hint">${t}</div>`}</div></div>`,Y=({children:e,onClose:t})=>s`<div class="modal" onClick=${a=>a.target===a.currentTarget&&t()}><div role="dialog" aria-modal="true">${e}</div></div>`,z=({name:e,grey:t,small:a,href:n,dot:l})=>n?s`<a class="avatar ${t?"grey":""} ${a?"small":""}" href=${n} aria-label="Menu">${lt(e)}${l?s`<span class="dot">${l}</span>`:""}</a>`:s`<div class="avatar ${t?"grey":""} ${a?"small":""}">${lt(e)}</div>`,ne={Client:{icon:"user",tile:"blue"},Cuisine:{icon:"flame",tile:"green"},Bar:{icon:"bar",tile:"brand"},Technique:{icon:"wrench",tile:"dark"},S\u00E9curit\u00E9:{icon:"shield",tile:"redl"}},ce={plat:{l:"Plat",icon:"bowl",badge:"green"},epuise:{l:"\xC9puis\xE9",icon:"ban",badge:""},allergie:{l:"Allergie",icon:"excl",badge:"red"},vip:{l:"VIP / Groupe",icon:"star",badge:"blue"},consigne:{l:"Consigne",icon:"msg",badge:"amber"}};async function ze(e,t,a){let n;if(!e.done_at&&e.photo_required){let i=await bt();if(!i)return T("Photo de preuve demand\xE9e",!0);n=i.dataUrl}let l=await a(()=>k(`/tasks/${e.id}/toggle`,{photo:n}));l&&(Ht(l),t())}function Ke(){let e=w.me,{data:t,error:a,reload:n}=P("/home",{poll:2e4}),[,l]=S(),i=t?.infos?.map(c=>c.id).join(",");if(j(()=>{i&&k("/infos/read",{ids:i.split(",").map(Number)}).catch(()=>{})},[i]),!t)return a?s`<${q} error=${a} reload=${n} />`:s`<${I} />`;let r=F(e),d=Date.now();return s`
    <div class="top">
      <div class="grow">
        <div class="kicker">Rushly · ${N(d)}</div>
        <h1>${Me(t.service)}</h1>
        <div class="meta"><span><${m} n="clock" s=${16} />Fin à ${M(t.service.end)}</span>${te(e)&&s`<span><${m} n="users" s=${16} />${t.present} / ${t.staff} présents</span>`}</div>
      </div>
      <${z} name=${e.member.name} href=${r?"#/menu":"#/moi"} dot=${e.unread||null} />
    </div>

    ${r&&t.pending_punches>0&&s`<a class="card dark" href="#/depointages" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <${m} n="clock" /><b style="flex:1">${t.pending_punches} dépointage${t.pending_punches>1?"s":""} à valider</b><${m} n="chev" /></a>`}

    <${Tt} data=${t} />

    ${t.incidents_total>0&&s`<div class="card flush">
      <div style="padding:16px 16px 4px"><h3>Incidents ouverts <span class="count">${t.incidents_total}</span></h3></div>
      <div style="padding:0 12px 12px">${t.incidents.map(c=>s`<a href=${`#/incidents/${c.id}`} class="row ${c.urgent?"red":""}" style="border-radius:12px;border:0;margin-top:6px">
        <div class="tile ${c.urgent?"red":ne[c.category].tile}"><${m} n=${c.title.includes("\xB0C")?"thermo":ne[c.category].icon} /></div>
        <div class="grow"><div class="t">${c.title}</div><div class="s ${c.urgent?"red":""}">${c.category} · ${$e(c.created_at)}</div></div>
        ${c.urgent?s`<span class="urgent">URGENT</span>`:""}</a>`)}</div>
      ${t.incidents_total>t.incidents.length&&s`<a class="row" href="#/incidents" style="min-height:44px;justify-content:center;color:var(--brand);font-weight:700">Voir les ${t.incidents_total} incidents</a>`}
    </div>`}

    ${t.late.map(c=>s`<div class="card amberbg" style="display:flex;gap:12px;align-items:center">
      <div style="flex:1"><div class="kicker">En retard · prévu ${M(c.due_at)}</div><div class="t">${c.title}</div><div class="s">${c.who}</div></div>
      <button class="btn" style="color:var(--ink)" onClick=${()=>ze(c,n,l)}><${m} n="check" />Fait</button></div>`)}

    ${(t.checklists.length>0||t.hygiene?.total>0)&&s`<div class="card"><h3>Checklists du service</h3>
      ${t.checklists.map(c=>{let p=c.after_at&&c.after_at>d&&!c.done;return s`<a href=${`#/checklist/${c.id}`} style="display:block;text-decoration:none;margin:12px 0;${p?"color:var(--muted)":""}">
          <div style="display:flex;justify-content:space-between"><span>${c.title}${p?` \xB7 \xE0 partir de ${M(c.after_at)}`:""}</span><b>${Math.round(c.done/(c.total||1)*100)} %</b></div>
          <${oe} pct=${c.done/(c.total||1)} /></a>`})}
      ${t.hygiene?.total>0&&s`<a href="#/hygiene" style="display:block;text-decoration:none;margin:12px 0">
        <div style="display:flex;justify-content:space-between"><span>Relevés températures</span><b>${t.hygiene.done} / ${t.hygiene.total}</b></div>
        <${oe} pct=${t.hygiene.done/t.hygiene.total} orange /></a>`}
    </div>`}

    ${t.handover&&s`<a class="card" href="#/passation" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <div class="tile brand"><${m} n="swap" /></div>
      <div style="flex:1"><div class="t">Passation du ${t.handover.service_name.toLowerCase()}</div><div class="s">${t.handover.points} point${t.handover.points>1?"s":""} · par ${t.handover.author}, ${M(t.handover.published_at)}</div></div>
      <span class="badge ${t.handover.read?"green":"amber"}">${t.handover.read?"Lue":"Non lue"}</span></a>`}

    <div style="display:flex;justify-content:space-between;align-items:center;margin:18px 2px 8px"><b style="color:var(--muted)">Infos du jour</b>
      ${r&&s`<a class="link" href="#/infos">+ Ajouter</a>`}</div>
    ${t.infos.length?s`<div class="chips">${t.infos.map(c=>s`<a href="#/infos" class="badge ${ce[c.kind].badge}" style="font-size:14px;padding:7px 12px;font-weight:600;text-decoration:none">${ce[c.kind].l} · ${c.text}</a>`)}</div>`:s`<div class="s">Aucune info pour aujourd'hui.</div>`}`}function Ka(){let e=w.me,[t,a]=y(w.me.member.post?"mine":"all"),{data:n,error:l,reload:i}=P(`/tasks?scope=${t}`,{poll:3e4}),[,r]=S(),d=Date.now(),c=o=>o.total&&o.done===o.total?s`<div class="s green">Terminée · ${M(o.last_done)}</div>`:o.after_at&&o.after_at>d?s`<div class="s">À partir de ${M(o.after_at)}</div>`:s`<div class="s ${o.before_at&&o.before_at<d?"red":""}">${o.before_at?`Avant ${M(o.before_at)}`:o.zone}</div>`,p=(o,b)=>s`<div class="row ${b?"late":""}">
    <${gt} big on=${!!o.done_at} late=${b} label=${o.title} onClick=${()=>ze(o,i,r)} />
    <div class="grow"><div class="t n">${o.title}</div>
      <div class="s">${o.done_at?`${o.done_name} \xB7 ${M(o.done_at)}`:[o.due_at&&(b?`Pr\xE9vu ${M(o.due_at)}`:M(o.due_at)),o.who&&(o.assignee_id?o.who:`Poste ${o.who}`)].filter(Boolean).join(" \xB7 ")}
      ${o.photo_required&&!o.done_at?s` · <span style="display:inline-flex;vertical-align:middle"><${m} n="camera" s=${14} /></span> photo`:""}</div></div>
    ${o.priority==="haute"&&!o.done_at&&s`<span class="badge amber">Haute</span>`}
  </div>`;return s`
    <${D} title="Tâches" kicker=${n?`${Me(n.service)} \xB7 ${N(d)}`:""}
      right=${F(e)&&s`<a class="iconbtn dark" href="#/tache/nouvelle" aria-label="Nouvelle tâche"><${m} n="plus" s=${26} /></a>`} />
    <${K} value=${t} onChange=${a} options=${[{v:"mine",l:ma(e)},{v:"all",l:"Tous postes"},{v:"done",l:"Termin\xE9es"}]} />
    ${n?n.hidden?s`<div class="card empty">Pointez votre arrivée pour voir les tâches du jour.</div>`:s`
      ${t!=="done"&&n.late.length>0&&s`<div class="sec red">En retard · ${n.late.length}</div>
        <div class="card flush" style="border-color:var(--warn)">${n.late.map(o=>p(o,!0))}</div>`}
      ${n.checklists.length>0&&s`<div class="sec">Checklists du service</div><div class="card flush">
        ${n.checklists.map(o=>s`<a class="row" href=${`#/checklist/${o.id}`}><${Ja} done=${o.done} total=${o.total} />
          <div class="grow"><div class="t">${o.title}</div>${c(o)}</div><${m} n="chev" /></a>`)}</div>`}
      ${t!=="done"?s`<div class="sec">À faire · ${n.todo.length}</div>
        ${n.todo.length?s`<div class="card flush">${n.todo.map(o=>p(o,!1))}</div>`:s`<div class="card empty">Rien à faire pour l'instant.</div>`}`:s`<div class="sec">Tâches terminées · ${n.done.length}</div>
        ${n.done.length?s`<div class="card flush">${n.done.map(o=>p(o,!1))}</div>`:s`<div class="card empty">Aucune tâche terminée.</div>`}`}
    `:l?s`<${q} error=${l} reload=${i} />`:s`<${I} />`}`}function Xa({id:e}){let{data:t,error:a,reload:n}=P(`/checklists/${e}`,{poll:2e4}),[,l]=S();if(!t)return a?s`<${q} error=${a} reload=${n} />`:s`<${I} />`;let i=t.items.filter(d=>d.done_at).length,r=i/(t.items.length||1);return s`
    <${D} backTo="/taches" title=${t.title} sub=${`Poste ${t.zone}${t.before_at?` \xB7 avant ${M(t.before_at)}`:""}${t.after_at?` \xB7 \xE0 partir de ${M(t.after_at)}`:""}`} />
    <div style="display:flex;justify-content:space-between;font-size:15px"><span>${i} sur ${t.items.length} faites</span><b>${Math.round(r*100)} %</b></div>
    <div style="margin-bottom:16px"><${oe} pct=${r} /></div>
    <${jt} data=${t} />
    <div class="card flush">${t.items.map(d=>s`<div class="row ${d.done_at?"":"cream"}">
      <${gt} big on=${!!d.done_at} label=${d.title} onClick=${()=>Ge(t,d)||ze(d,n,l)} />
      <div class="grow"><div class="t ${d.done_at?"n":""}">${d.title}</div>
        ${d.done_at?s`<div class="s">${d.done_name} · ${M(d.done_at)}${d.photo_file?s` · <a href=${`/api/files/${d.photo_file}`} target="_blank">photo</a>`:""}</div>`:s`<div class="s ${d.photo_required?"brand":""}">${d.photo_required?"Photo de preuve demand\xE9e":"\xC0 faire"}${Rt(d,t)}</div>`}</div>
      ${!d.done_at&&!!d.photo_required&&s`<button class="btn dark small" onClick=${()=>Ge(t,d)||ze(d,n,l)}><${m} n="camera" s=${18} />Photo</button>`}
    </div>`)}</div>
    <a class="btn block" href="#/signaler" style="margin-top:16px"><span style="color:var(--brand)"><${m} n="alert" /></span>Un problème ? Signaler</a>`}function Ya(){let e=w.me.est.settings.posts,t=P("/team"),[a,n]=y({title:"",post:e[0],assignee_id:null,due:"end",time:"",priority:"normale",photo_required:!1}),[l,i]=y(!1),[r,d]=S(),c=u=>g=>n({...a,[u]:g}),p=()=>{if(a.due==="15")return Date.now()+15*6e4;if(a.due==="60")return Date.now()+36e5;if(a.due==="end")return w.me.service.end;if(a.due==="time"&&a.time){let[u,g]=a.time.split(":"),v=new Date;return v.setHours(+u,+g,0,0),v<Date.now()-6*36e5&&v.setDate(v.getDate()+1),v.getTime()}return null},o=t.data?.find(u=>u.id===a.assignee_id),b=a.assignee_id?o?.name:{Plonge:"la Plonge",Bar:"le Bar",Salle:"la Salle",Cuisine:"la Cuisine"}[a.post]||a.post,$=async()=>{if(!a.title.trim())return T("\xC9crivez la t\xE2che",!0);await d(()=>k("/tasks",{title:a.title,post:a.assignee_id?"":a.post,assignee_id:a.assignee_id,due_at:p(),priority:a.priority,photo_required:a.photo_required}),"T\xE2che cr\xE9\xE9e")&&B("/taches")};return s`<div class="app nonav" style="padding:0">
    <${D} close title="Nouvelle tâche" />
    <label class="lbl">Quoi ?</label>
    <input class="input strong" value=${a.title} onInput=${u=>c("title")(u.target.value)} placeholder="Dresser la salle du fond" />
    <label class="lbl">Pour qui ?</label>
    <div class="chips">${e.map(u=>s`<button class="chip ${!a.assignee_id&&a.post===u?"on":""}" onClick=${()=>n({...a,post:u,assignee_id:null})}>${u}</button>`)}
      <button class="chip ${a.assignee_id?"on":""}" onClick=${()=>i(!l)}><${m} n="user" s=${18} />${o?o.name:"Une personne"}</button></div>
    ${l&&s`<div class="card flush" style="margin-top:10px">${(t.data||[]).filter(u=>u.active&&u.role!=="hr").map(u=>s`<button class="row" onClick=${()=>{n({...a,assignee_id:u.id}),i(!1)}}>
      <${z} name=${u.name} grey small /><div class="grow"><div class="t">${u.name}</div><div class="s">${u.post||""}</div></div></button>`)}</div>`}
    <div class="s" style="margin-top:8px">${a.assignee_id?`Seul(e) ${o?.name} la verra.`:`Tout le monde au poste ${a.post} la verra, extras compris.`}</div>
    <label class="lbl">Avant quelle heure ?</label>
    <div class="chips">
      ${[["15","Dans 15 min"],["60","Dans 1 h"]].map(([u,g])=>s`<button class="chip ${a.due===u?"on":""}" onClick=${()=>c("due")(u)}>${g}</button>`)}
      <input type="time" class="chip ${a.due==="time"?"on":""}" style="width:120px" value=${a.time} aria-label="Heure précise" onInput=${u=>n({...a,due:"time",time:u.target.value})} />
      <button class="chip ${a.due==="end"?"on":""}" onClick=${()=>c("due")("end")}>Fin du service</button>
    </div>
    <label class="lbl">Priorité</label>
    <div class="split"><button class="btn ${a.priority==="normale"?"dark":""}" onClick=${()=>c("priority")("normale")}>Normale</button>
      <button class="btn ${a.priority==="haute"?"brand":""}" onClick=${()=>c("priority")("haute")}>Haute</button></div>
    <label class="card" style="display:flex;gap:12px;align-items:center;margin-top:16px;cursor:pointer"><${m} n="camera" /><b style="flex:1">Demander une photo de preuve</b>
      <input type="checkbox" style="width:24px;height:24px" checked=${a.photo_required} onChange=${u=>c("photo_required")(u.target.checked)} /></label>
    <${V}><button class="btn block big brand" disabled=${r} onClick=${$}>Créer et prévenir ${b}</button>
      <div class="hint"><a class="link" href="#/modele/nouveau">Tâche qui revient ? Créer un modèle de checklist</a></div><//>
  </div>`}function Za(){let{data:e,error:t,reload:a}=P("/templates"),n=w.me.est.settings.services,l=i=>i.services==="all"?"Tous les services":i.services.split(",").map(r=>n.find(d=>d.id===r)?.name||r).join(", ");return s`<${D} backTo="/menu" title="Checklists" sub="Modèles créés une fois, générés à chaque service" />
    ${e?s`
      ${["service","nettoyage"].map(i=>s`<div class="sec">${i==="service"?"Service":"Plan de nettoyage (HACCP)"}</div>
        <div class="card flush">${e.filter(r=>r.kind===i).map(r=>s`<a class="row" href=${`#/modele/${r.id}`}>
          <div class="tile"><${m} n=${i==="service"?"list":"shield"} /></div>
          <div class="grow"><div class="t">${r.title}</div><div class="s">${r.zone} · ${l(r)} · ${r.items.length} points · ${r.days==="1111111"?"tous les jours":r.days.split("").map((d,c)=>d==="1"?ht[c]:"\xB7").join(" ")}</div></div><${m} n="chev" /></a>`)}
          ${!e.some(r=>r.kind===i)&&s`<div class="empty">Aucun modèle</div>`}</div>`)}`:t?s`<${q} error=${t} reload=${a} />`:s`<${I} />`}
    <${V}><a class="btn block big brand" href="#/modele/nouveau">+ Nouveau modèle</a><//>`}function es({id:e}){let t=e==="nouveau",{data:a}=P(t?null:"/templates"),n=w.me.est.settings.services,[l,i]=y(null),[r,d]=S();if(j(()=>{if(t)i({title:"",zone:"Salle",kind:"service",days:"1111111",services:"all",before_time:"",after_time:"",items:[{label:"",photo:!1}]});else if(a){let v=a.find(h=>h.id===Number(e));v&&i({...v,before_time:v.before_time||"",after_time:v.after_time||""})}},[a]),!l)return s`<${I} />`;let c=v=>h=>i({...l,[v]:h}),p=(v,h)=>c("items")(l.items.map((x,E)=>E===v?{...x,...h}:x)),o=(v,h)=>{let x=[...l.items],[E]=x.splice(v,1);x.splice(v+h,0,E),c("items")(x)},b=l.services==="all"?n.map(v=>v.id):l.services.split(","),$=v=>{let h=b.includes(v)?b.filter(x=>x!==v):[...b,v];h.length&&c("services")(h.length===n.length?"all":h.join(","))},u=async()=>{await d(()=>U(t?"/templates":`/templates/${e}`,{method:t?"POST":"PUT",body:l}),"Mod\xE8le enregistr\xE9")&&B("/modeles")},g=async()=>{confirm("Supprimer ce mod\xE8le ? Les checklists d\xE9j\xE0 g\xE9n\xE9r\xE9es restent.")&&await d(()=>U(`/templates/${e}`,{method:"DELETE"}),"Mod\xE8le supprim\xE9")&&B("/modeles")};return s`<div class="app nonav" style="padding:0">
    <${D} backTo="/modeles" title="Modèle de checklist" sub="Créé une fois, généré à chaque service" />
    <input class="input strong" style="border:2px solid var(--ink)" placeholder="Mise en place salle" value=${l.title} onInput=${v=>c("title")(v.target.value)} />
    <label class="lbl">Type</label>
    <${K} value=${l.kind} onChange=${c("kind")} options=${[{v:"service",l:"Service"},{v:"nettoyage",l:"Nettoyage (HACCP)"}]} />
    <label class="lbl" style="margin-top:0">Zone</label>
    <${O} value=${l.zone} onChange=${c("zone")} options=${["Salle","Bar","Cuisine","Terrasse","Plonge"]} />
    <label class="lbl">Quand ?</label>
    <div class="days">${ht.map((v,h)=>s`<button class=${l.days[h]==="1"?"on":""} aria-pressed=${l.days[h]==="1"} onClick=${()=>c("days")(l.days.split("").map((x,E)=>E===h?x==="1"?"0":"1":x).join(""))}>${v}</button>`)}</div>
    <div class="split" style="margin-top:10px">${n.map(v=>s`<button class="btn ${b.includes(v.id)?"dark":""}" onClick=${()=>$(v.id)}>${v.name}</button>`)}</div>
    <div class="split" style="margin-top:4px">
      <div><label class="lbl">À finir avant</label><input type="time" class="input" value=${l.before_time} onInput=${v=>c("before_time")(v.target.value)} /></div>
      <div><label class="lbl">À partir de</label><input type="time" class="input" value=${l.after_time} onInput=${v=>c("after_time")(v.target.value)} /></div>
    </div>
    <label class="lbl">Points à cocher · ${l.items.filter(v=>v.label.trim()).length}</label>
    <div class="card flush">${l.items.map((v,h)=>s`<div class="row" style="min-height:56px;padding:8px 10px;gap:6px">
      <div style="display:flex;flex-direction:column">
        <button class="link" style="text-decoration:none;color:var(--muted)" disabled=${h===0} aria-label="Monter" onClick=${()=>o(h,-1)}>▲</button>
        <button class="link" style="text-decoration:none;color:var(--muted)" disabled=${h===l.items.length-1} aria-label="Descendre" onClick=${()=>o(h,1)}>▼</button></div>
      <input class="input" style="border:0;min-height:44px;padding:8px" placeholder="Nouveau point" value=${v.label} onInput=${x=>p(h,{label:x.target.value})} />
      <select class="chip ${v.min_sec?"on":""}" style="padding:6px 6px;max-width:92px" title="Durée minimale : on ne peut pas cocher ce point plus vite" aria-label="Durée minimale"
        value=${v.min_sec||0} onChange=${x=>p(h,{min_sec:Number(x.target.value)})}>${qt.map(x=>s`<option value=${x}>${Bt(x)}</option>`)}</select>
      <button class="chip ${v.photo?"on brand":""}" style="padding:6px 10px" aria-pressed=${v.photo} title="Photo de preuve" aria-label="Photo de preuve" onClick=${()=>p(h,{photo:!v.photo})}><${m} n="camera" s=${16} /></button>
      <button class="iconbtn" style="width:40px;height:40px;border:0" aria-label="Supprimer le point" onClick=${()=>c("items")(l.items.filter((x,E)=>E!==h))}><${m} n="trash" s=${18} /></button>
    </div>`)}</div>
    <button class="btn block dashed" onClick=${()=>c("items")([...l.items,{label:"",photo:!1}])}>+ Ajouter un point</button>
    ${!t&&s`<div style="text-align:center;margin-top:18px"><button class="link red" onClick=${g}>Supprimer ce modèle</button></div>`}
    <${V}><button class="btn block big brand" disabled=${r} onClick=${u}>Enregistrer le modèle</button><//>
  </div>`}function ts(){let e=w.me,[t,a]=y({category:null,title:"",photo:null,urgent:!1,description:""}),[n,l]=y(!1),[i,r]=S(),d=p=>o=>a({...t,[p]:o}),c=async()=>{await r(()=>k("/incidents",t),t.urgent?"Incident urgent envoy\xE9, les managers sont pr\xE9venus":"Incident signal\xE9")&&(w.onSignalDone?w.onSignalDone():B("/incidents"))};return s`<div class="app nonav" style="padding:0">
    <${D} backTo="/" title="Signaler" sub=${`${Me(e.service)}${e.member?.post?` \xB7 ${e.member.post}`:""} \xB7 ${M(Date.now())}`} />
    <div class="sec" style="margin-top:0">1 · Catégorie</div>
    <div class="grid3">${Object.keys(ne).map(p=>s`<button class="cat ${t.category===p?"on":""}" aria-pressed=${t.category===p} onClick=${()=>a({...t,category:p,title:t.category===p?t.title:""})}>
      <span style=${t.category===p?"":`color:${ga[p]}`}><${m} n=${ne[p].icon} s=${26} /></span>${p}</button>`)}</div>
    <div class="sec">2 · En quelques mots</div>
    <input class="input strong" style=${t.title?"border:2px solid var(--ink)":""} placeholder="Ex. : frigo du bar à 7 °C" value=${t.title} maxlength="120" onInput=${p=>d("title")(p.target.value)} />
    ${t.category&&s`<div class="chips" style="margin-top:10px">${ba[t.category].map(p=>s`<button class="chip ${t.title===p?"on":""}" onClick=${()=>d("title")(p)}>${p}</button>`)}</div>`}
    ${n?s`<textarea class="input" style="margin-top:12px" placeholder="Détails (facultatif)" value=${t.description} onInput=${p=>d("description")(p.target.value)} />`:s`<div style="margin-top:10px"><button class="link" onClick=${()=>l(!0)}>+ Ajouter une description</button></div>`}
    <div class="split" style="margin-top:16px;align-items:start">
      <${ua} value=${t.photo} onChange=${d("photo")} />
      <button class="btn ${t.urgent?"redfill":"redo"}" aria-pressed=${t.urgent} onClick=${()=>d("urgent")(!t.urgent)}><${m} n="bell" />Urgent</button>
    </div>
    ${t.urgent&&s`<div class="s red" style="margin-top:8px">Urgent : les managers sont notifiés tout de suite.</div>`}
    <${V} hint="Photo et description facultatives"><button class="btn block big brand" disabled=${i||!t.category||!t.title.trim()} onClick=${c}><${m} n="send" />Envoyer</button><//>
  </div>`}function as(){let[e,t]=y("open"),{data:a,error:n,reload:l}=P("/incidents",{poll:2e4}),i=r=>r.status==="r\xE9solu"?s`<a class="row" href=${`#/incidents/${r.id}`}><div class="tile green"><${m} n="check" /></div>
        <div class="grow"><div class="t">${r.title}</div><div class="s">${r.category} · « ${r.resolution} » · ${r.resolved_name}, ${M(r.resolved_at)}</div></div></a>`:s`<a class="row ${r.urgent?"red":""}" href=${`#/incidents/${r.id}`}><div class="tile ${r.urgent?"red":ne[r.category].tile}"><${m} n=${ne[r.category].icon} /></div>
        <div class="grow"><div class="t">${r.title}</div><div class="s ${r.urgent?"red":""}">${r.category} · ${r.by} · ${M(r.created_at)}</div></div>
        ${r.urgent?s`<span class="urgent">URGENT</span>`:s`<${m} n="chev" />`}</a>`;return s`<${D} title="Incidents" kicker=${`${Me(w.me.service)} \xB7 ${N(Date.now())}`} />
    ${a?s`
      <${K} value=${e} onChange=${t} options=${[{v:"open",l:`Ouverts (${a.open.length})`},{v:"resolved",l:`R\xE9solus (${a.resolved.length})`}]} />
      ${e==="open"?s`
        ${a.open.length?a.open.map(r=>s`<div class="card flush" style=${r.urgent?"border-color:var(--alert)":""}>${i(r)}</div>`):s`<div class="card empty">Aucun incident ouvert. Bon service !</div>`}
        ${a.resolved.length>0&&s`<div class="sec">Résolus récemment</div><div class="card flush">${a.resolved.slice(0,3).map(i)}</div>`}`:a.resolved.length?s`<div class="card flush">${a.resolved.map(i)}</div>`:s`<div class="card empty">Aucun incident résolu ces 12 dernières heures.</div>`}
      <div class="note"><${m} n="info" s=${16} />Un incident encore ouvert à la fin du service passe tout seul dans la passation.</div>`:n?s`<${q} error=${n} reload=${l} />`:s`<${I} />`}`}function ss({id:e}){let t=w.me,{data:a,error:n,reload:l}=P(`/incidents/${e}`),[i,r]=y(""),[d,c]=S();if(!a)return n?s`<${q} error=${n} reload=${l} />`:s`<${I} />`;let p=a.status==="ouvert",o=async()=>{if(!i.trim())return xe("/incidents");await c(()=>k(`/incidents/${e}/note`,{text:i}),"Note ajout\xE9e")&&(r(""),l())},b=async()=>{if(!i.trim())return T("Ajoutez une note de r\xE9solution",!0);await c(()=>k(`/incidents/${e}/resolve`,{resolution:i}),"Incident r\xE9solu")&&xe("/incidents")};return s`<div class="app nonav" style="padding:0">
    <div class="top"><button class="iconbtn" aria-label="Retour" onClick=${()=>xe("/incidents")}><${m} n="back" /></button><div class="grow"></div>
      <span class="badge ${p?"redfill":"green"}" style="font-size:13px;padding:6px 12px">${p?a.urgent?"URGENT \xB7 OUVERT":"OUVERT":"R\xC9SOLU"}</span></div>
    <div class="s" style="display:flex;gap:6px;align-items:center;font-weight:600;color:var(--muted)"><${m} n=${ne[a.category].icon} s=${16} />${a.category}</div>
    <h1 class="sm" style="margin-bottom:14px">${a.title}</h1>
    ${a.photo_file&&s`<div style="margin-bottom:12px"><${va} id=${a.photo_file} /></div>`}
    ${a.description&&s`<div class="card">${a.description}</div>`}
    <div class="card"><div class="sec" style="margin-top:0">Suivi</div>
      ${a.events.map($=>s`<div style="display:flex;gap:14px;margin:6px 0"><b style="width:46px;flex:none">${M($.at)}</b><span>${$.text}</span></div>`)}</div>
    ${p&&t.member.role!=="extra"&&s`<div class="card"><div class="sec" style="margin-top:0">Note de résolution</div>
      <${O} value=${i} onChange=${r} options=${ha} />
      <textarea class="input" style="margin-top:12px" placeholder="Ce qui a été fait…" value=${i} onInput=${$=>r($.target.value)} /></div>
      <${V}><div class="split" style="gap:10px"><button class="btn big" style="flex:.8" disabled=${d} onClick=${o}>Garder ouvert</button>
        <button class="btn big green" disabled=${d} onClick=${b}><${m} n="check" />Résolu</button></div><//>`}
  </div>`}function ns(){let e=w.me,{data:t,loading:a,error:n,reload:l}=P("/handover/latest"),[i,r]=S();if(n)return s`<${q} error=${n} reload=${l} />`;if(a&&!t)return s`<${I} />`;let d=F(e)&&s`<a class="btn dark small" href="#/passation/rediger"><${m} n="plus" s=${18} />Rédiger</a>`;if(!t)return s`<${D} title="Passation" right=${d} /><div class="card empty">Aucune passation publiée pour l'instant.</div>`;let c=we.filter($=>t.sections[$]?.trim()),p=we.filter($=>!t.sections[$]?.trim()),o=t.reads.filter($=>$.member_id!==e.member.id),b=async()=>{await r(()=>k(`/handover/${t.id}/read`),"Lecture confirm\xE9e")&&l()};return s`
    <div class="top"><div class="grow"><div class="sub">Du ${t.service_name.toLowerCase()} · par ${t.author}, ${M(t.published_at)}</div><h1>Passation</h1></div>
      <div style="display:flex;gap:8px;align-items:center"><span class="badge ${t.read?"green":"amber"}">${t.read?"Lue":"Non lue"}</span>${d}</div></div>
    ${t.auto.length>0&&s`<div class="sec">Reste à régler</div>
      ${t.auto.map($=>$.type==="incident"?s`<a class="card ${$.resolved?"":"redbg"}" href=${`#/incidents/${$.id}`} style="display:flex;gap:12px;text-decoration:none;${$.resolved?"opacity:.6":""}">
            <span style=${$.resolved?"color:var(--green)":""}><${m} n=${$.resolved?"check":"alert"} s=${26} /></span>
            <div><div class="t">${$.title}</div><div class="s ${$.resolved?"green":"red"}">${$.resolved?"R\xE9gl\xE9 depuis":`${$.sub}${$.last&&!$.last.startsWith("Signal\xE9")?` \xB7 ${$.last.replace(/^Note : /,"")}`:""}`}</div></div></a>`:s`<div class="card" style="display:flex;gap:12px;align-items:center"><span style="width:22px;height:22px;border:2px solid var(--muted);border-radius:5px;flex:none"></span>
            <div><div class="t">${$.title}</div><div class="s">${$.sub}</div></div></div>`)}`}
    <div class="sec">Notes du manager</div>
    <div class="card flush">
      ${c.map($=>s`<div class="kv"><b>${$}</b><span style="white-space:pre-wrap">${t.sections[$]}</span></div>`)}
      ${p.length>0&&s`<div class="kv"><b style="color:var(--muted)">${p.join(", ")}</b><span class="sub" style="font-size:15px">Rien à signaler</span></div>`}
    </div>
    ${t.read?s`<div class="card greenbg" style="text-align:center;font-weight:700">Lu à ${M(t.reads.find($=>$.member_id===e.member.id).at)}</div>`:s`<button class="btn block big green" style="margin-top:8px" disabled=${i} onClick=${b}><${m} n="check" w=${3} />J'ai lu</button>`}
    ${o.length>0&&s`<div class="s" style="text-align:center;margin-top:8px">Déjà lu par ${o.map($=>`${$.name} (${M($.at)})`).join(", ").replace(/, ([^,]*)$/," et $1")}</div>`}`}function is(){let e=w.me,{data:t,error:a,reload:n}=P("/handover/draft"),[l,i]=y(null),[r,d]=y("Divers"),[c,p]=S(),o=vt({});if(j(()=>{t&&!l&&i(Object.fromEntries(we.map(g=>[g,t.sections[g]||""])))},[t]),!t||!l)return a?s`<${q} error=${a} reload=${n} />`:s`<${I} />`;let b=()=>U("/handover/draft",{method:"PUT",body:{sections:l}}).catch(()=>{}),$=g=>{let v=l[r];i({...l,[r]:(v?v.trimEnd()+`
`:"")+g}),setTimeout(()=>o.current[r]?.focus(),0)},u=async()=>{await p(()=>k("/handover/publish",{sections:l}),"Passation publi\xE9e, l'\xE9quipe est pr\xE9venue")&&B("/passation")};return s`<div class="app nonav" style="padding:0">
    <${D} backTo="/passation" title="Passation" sub=${`${Ce(t.service.name.toLowerCase())} \u2192 ${t.next_name.toLowerCase()} \xB7 par ${e.member.name}`}
      right=${s`<span class="badge ${t.published_at?"green":"amber"}" style="font-size:13px;padding:6px 10px">${t.published_at?"Publi\xE9e":"Brouillon"}</span>`} />
    <div class="card"><div class="sec" style="margin-top:0">Repris automatiquement</div>
      ${t.auto.length?t.auto.map(g=>s`<div style="display:flex;gap:12px;align-items:center;margin:10px 0">
        <div class="tile ${g.type==="incident"?"red":""}" style="width:36px;height:36px"><${m} n=${g.type==="incident"?"alert":"tasks"} s=${18} /></div>
        <div><div class="t" style="font-size:15px">${g.title}</div><div class="s">${g.sub}</div></div></div>`):s`<div class="s">Aucun incident ouvert ni tâche en suspens.</div>`}</div>
    <div class="card flush">${we.map(g=>s`<div class="kv" style="align-items:center"><b>${g}</b>
      <textarea ref=${v=>{o.current[g]=v}} rows="1" placeholder="+ Ajouter" value=${l[g]} onFocus=${()=>d(g)} onBlur=${b}
        onInput=${v=>{i({...l,[g]:v.target.value}),v.target.style.height="auto",v.target.style.height=v.target.scrollHeight+"px"}} /></div>`)}</div>
    <div style="font-weight:600;color:var(--muted);margin:16px 2px 8px">Phrases prêtes <span class="s">(ajoutées dans « ${r} »)</span></div>
    <div class="chips">${fa.map(g=>s`<button class="chip" onMouseDown=${v=>v.preventDefault()} onClick=${()=>$(g)}>${g.replace(/ : $/,"")}</button>`)}</div>
    <${V} hint="Chacun confirme sa lecture : « lu par Karim, 9h12 »"><button class="btn block big dark" disabled=${c} onClick=${u}>${t.published_at?"Republier":"Publier"} pour l'équipe du ${t.next_name.toLowerCase()}</button><//>
  </div>`}function ls(){let e=w.me,t=F(e),{data:a,error:n,reload:l}=P("/infos"),[i,r]=y("plat"),[d,c]=y(""),[p,o]=S(),b=async()=>{await o(()=>k("/infos",{kind:i,text:d}),"Info publi\xE9e")&&(c(""),l())},$=async u=>{await o(()=>U(`/infos/${u}`,{method:"DELETE"}),"Info retir\xE9e")&&l()};return s`<${D} backTo="/" title="Infos du jour" sub=${`${Ce(ve(Date.now()))} \xB7 expirent \xE0 minuit`} />
    ${t&&s`
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">${Object.entries(ce).map(([u,g])=>s`<button class="cat ${i===u?"on":""}" style="padding:10px 2px;font-size:13px" aria-pressed=${i===u} onClick=${()=>r(u)}><${m} n=${g.icon} />${g.l.split(" ")[0]}</button>`)}</div>
      <label class="lbl">Message</label>
      <textarea class="input" style=${d?"border:2px solid var(--ink)":""} maxlength="200" placeholder="Table 7 : allergie aux fruits à coque" value=${d} onInput=${u=>c(u.target.value)} />
      <button class="btn block big brand" style="margin-top:12px" disabled=${p||!d.trim()} onClick=${b}>Publier pour l'équipe</button>`}
    <div class="sec">Publiées aujourd'hui</div>
    ${a?a.length?s`<div class="card flush">${a.map(u=>s`<div class="row">
      <span class="badge ${ce[u.kind].badge}" style="min-width:64px;justify-content:center">${ce[u.kind].l.split(" ")[0]}</span>
      <div class="grow"><div class="t n">${u.text}</div><div class="s">${M(u.created_at)} · lu par ${u.reads} sur ${u.staff}</div></div>
      ${t&&s`<button class="iconbtn" style="border:0;width:40px;height:40px" aria-label="Retirer" onClick=${()=>$(u.id)}><${m} n="trash" s=${18} /></button>`}</div>`)}</div>`:s`<div class="card empty">Aucune info aujourd'hui.</div>`:n?s`<${q} error=${n} />`:s`<${I} />`}`}function rs(){let[e,t]=y("all"),[a,n]=y(7),{data:l,error:i,reload:r}=P(`/history?type=${e}&days=${a}`),d=[];for(let p of l||[]){let o=new Date(p.at).toDateString();d.at(-1)?.k!==o&&d.push({k:o,at:p.at,items:[]}),d.at(-1).items.push(p)}let c=p=>{let o=Math.round((new Date().setHours(0,0,0,0)-new Date(p).setHours(0,0,0,0))/864e5);return`${o===0?"Aujourd'hui \xB7 ":o===1?"Hier \xB7 ":""}${ve(p)}`};return s`<${D} backTo="/menu" title="Historique" right=${s`<button class="btn small" onClick=${()=>n(a===7?30:a===30?90:7)}><${m} n="calendar" s=${18} />${a} jours</button>`} />
    <${O} scroll value=${e} onChange=${t} options=${[{v:"all",l:"Tout"},{v:"incidents",l:"Incidents"},{v:"tasks",l:"T\xE2ches"},{v:"handovers",l:"Passations"},{v:"readings",l:"Relev\xE9s"}]} />
    ${l?d.length?d.map(p=>s`<div class="sec">${c(p.at)}</div><div class="card flush">${p.items.map(o=>{let[b,$,u]=_a[o.type];return s`<div class="row"><div class="tile ${o.ok===!1?u:$}"><${m} n=${b} /></div>
        <div class="grow"><div class="t">${o.title}</div><div class="s">${o.sub} · ${M(o.at)}</div></div></div>`})}</div>`):s`<div class="card empty" style="margin-top:14px">Rien sur cette période.</div>`:i?s`<${q} error=${i} reload=${r} />`:s`<${I} />`}`}var Me,ma,ht,ba,ga,ha,we,fa,_a;Me=e=>`Service du ${e.name.toLowerCase()}`,ma=e=>e.member.post?`Moi + ${e.member.post.split(",")[0]}`:"Moi";ht=["L","M","M","J","V","S","D"];ba={Client:["Plat renvoy\xE9","Client m\xE9content","Attente trop longue","Erreur de commande"],Cuisine:["Produit manquant","Mat\xE9riel en panne","Retard en cuisine","Br\xFBlure ou coupure"],Bar:["Plus de gla\xE7ons","F\xFBt vide","Machine \xE0 caf\xE9 en panne","Casse de verres"],Technique:["Frigo hors temp\xE9rature","Machine en panne","Fuite d'eau","Coupure \xE9lectrique"],S\u00E9curit\u00E9:["Verre cass\xE9","Sol glissant","Client agressif","Personne bless\xE9e"]},ga={Client:"var(--blue)",Cuisine:"var(--green)",Bar:"var(--brand)",Technique:"var(--ink)",S\u00E9curit\u00E9:"var(--red)"};ha=["Technicien appel\xE9","R\xE9par\xE9","Produits jet\xE9s","Client satisfait","Remplac\xE9"];we=["Clients","Stock","Technique","R\xE9servations","Divers"];fa=["RAS","\xC0 commander : ","Client \xE0 rappeler : ","R\xE9parateur pr\xE9vu : "];_a={incident:["alert","green","redl"],handover:["swap","brand","brand"],readings:["thermo","blue","redl"],reception:["box","green","redl"],tasks:["tasks","","amber"]};function os(){let[e,t]=y("temp"),{data:a,error:n,reload:l}=P("/hygiene",{poll:3e4}),[i,r]=S(),[d,c]=y(null),[p,o]=y(null),b=F(w.me);if(!a)return G(a,n,l);let $=async()=>{let u=await r(()=>k("/readings",{equipment_id:d.e.id,value:d.v}));u&&(T(u.out?"Hors limites : incident urgent cr\xE9\xE9, manager pr\xE9venu":"Relev\xE9 enregistr\xE9",u.out),c(null),l())};return s`
    <${D} title="Hygiène" kicker=${`HACCP \xB7 service du ${a.service.name.toLowerCase()}`}
      right=${["owner","manager","hr"].includes(w.me.member.role)&&s`<a class="btn small" href="/print/haccp" target="_blank" rel="noopener"><${m} n="download" s=${18} />PDF</a>`} />
    <${K} value=${e} onChange=${t} options=${[{v:"temp",l:`Temp\xE9ratures ${a.done}/${a.equipment.length}`},{v:"recep",l:"R\xE9ception"},{v:"clean",l:"Nettoyage"}]} />
    ${e==="temp"&&s`
      <div class="card flush">${a.equipment.map(u=>{let g=u.reading;return s`<button class="row" style="width:100%;text-align:left;background:none;border-left:0;border-right:0;border-top:0;cursor:pointer" onClick=${()=>c({e:u,v:g?.value??u.last??Math.round((u.min+u.max)/2)})}>
          <div class="tile ${g?g.out_of_range?"red":"green":"dark"}"><${m} n="thermo" /></div>
          <div class="grow"><div class="t">${u.name}</div><div class="s">Entre ${le(u.min)} et ${le(u.max)}</div></div>
          ${g?s`<div style="text-align:right"><b class=${g.out_of_range?"red":""}>${le(g.value)}</b><div class="s">${g.name} · ${M(g.at)}</div></div>`:s`<span class="badge amber">À relever</span>`}
        </button>`})}${!a.equipment.length&&s`<div class="empty" style="padding:16px">Aucun équipement.</div>`}</div>
      ${b&&s`<button class="btn dashed block" onClick=${()=>o({name:"",min:0,max:4})}><${m} n="plus" />Ajouter un équipement</button>`}`}
    ${e==="recep"&&s`
      <a class="btn brand block big" href="#/reception"><${m} n="box" />Nouvelle réception</a>
      <div class="sec">Aujourd'hui · ${a.receptions.length}</div>
      ${a.receptions.length?s`<div class="card flush">${a.receptions.map(u=>s`<div class="row">
        <div class="tile ${u.conform?"green":"red"}"><${m} n="box" /></div>
        <div class="grow"><div class="t">${u.supplier}</div><div class="s">${le(u.temp)}${u.lot?` \xB7 lot ${u.lot}`:""} · ${u.name} · ${M(u.at)}</div></div>
        <span class="badge ${u.conform?"green":"red"}">${u.conform?"Conforme":"Refus\xE9e"}</span></div>`)}</div>`:s`<div class="card empty">Aucune livraison enregistrée aujourd'hui.</div>`}`}
    ${e==="clean"&&s`
      ${a.cleaning.length?s`<div class="card flush">${a.cleaning.map(u=>s`<a class="row" href=${`#/checklist/${u.id}`}>
        <div class="tile ${u.done===u.total?"green":"dark"}"><${m} n="list" /></div>
        <div class="grow"><div class="t">${u.title}</div><div class="s">${u.done} / ${u.total} faits</div></div><${m} n="chev" /></a>`)}</div>`:s`<div class="card empty">Pas de plan de nettoyage sur ce service.${b&&s` <a class="link" href="#/modeles">Créer une checklist « Nettoyage »</a>`}</div>`}`}

    ${d&&s`<${Y} onClose=${()=>c(null)}>
      <h3>${d.e.name}</h3><div class="s">Limites : ${le(d.e.min)} à ${le(d.e.max)}</div>
      <div class="stepper" style="margin:18px 0">
        <button aria-label="Moins 0,5 degré" onClick=${()=>c({...d,v:Math.round((d.v-.5)*10)/10})}>−</button>
        <div class="val ${d.v<d.e.min||d.v>d.e.max?"red":""}">${String(d.v).replace(".",",")}<small> °C</small></div>
        <button aria-label="Plus 0,5 degré" onClick=${()=>c({...d,v:Math.round((d.v+.5)*10)/10})}>+</button>
      </div>
      ${(d.v<d.e.min||d.v>d.e.max)&&s`<div class="note red" style="margin-bottom:12px">Hors limites : un incident urgent sera créé et le manager prévenu.</div>`}
      <button class="btn brand block big" disabled=${i} onClick=${$}>Enregistrer le relevé</button>
      ${b&&s`<button class="btn block redo" style="margin-top:10px" onClick=${async()=>{confirm("Retirer cet \xE9quipement ?")&&await r(()=>U(`/equipment/${d.e.id}`,{method:"DELETE"}))&&(c(null),l())}}>Retirer l'équipement</button>`}
    <//>`}
    ${p&&s`<${Y} onClose=${()=>o(null)}>
      <h3>Nouvel équipement</h3>
      <label class="lbl">Nom</label><input class="input" value=${p.name} placeholder="Frigo bar" onInput=${u=>o({...p,name:u.target.value})} />
      <div class="split"><div><label class="lbl">Min °C</label><input class="input" type="number" step="0.5" value=${p.min} onInput=${u=>o({...p,min:u.target.value})} /></div>
        <div><label class="lbl">Max °C</label><input class="input" type="number" step="0.5" value=${p.max} onInput=${u=>o({...p,max:u.target.value})} /></div></div>
      <button class="btn brand block" style="margin-top:16px" disabled=${i} onClick=${async()=>{await r(()=>k("/equipment",p),"\xC9quipement ajout\xE9")&&(o(null),l())}}>Ajouter</button>
    <//>`}`}function ds(){let{data:e}=P("/hygiene"),[t,a]=y({supplier:"",temp:3,lot:"",conform:!0,photo:null}),[n,l]=S(),i=r=>d=>a({...t,[r]:d});return s`<div class="app nonav" style="padding:0">
    <${D} close title="Réception marchandises" />
    <label class="lbl">Fournisseur</label>
    ${e?.suppliers?.length>0&&s`<${O} scroll options=${e.suppliers} value=${t.supplier} onChange=${i("supplier")} />`}
    <input class="input" style="margin-top:8px" placeholder="Autre fournisseur" value=${t.supplier} onInput=${r=>i("supplier")(r.target.value)} />
    <label class="lbl">Température à cœur</label>
    <div class="stepper"><button aria-label="Moins" onClick=${()=>i("temp")(Math.round((t.temp-.5)*10)/10)}>−</button>
      <div class="val">${String(t.temp).replace(".",",")}<small> °C</small></div>
      <button aria-label="Plus" onClick=${()=>i("temp")(Math.round((t.temp+.5)*10)/10)}>+</button></div>
    <label class="lbl">N° de lot (facultatif)</label>
    <input class="input" value=${t.lot} onInput=${r=>i("lot")(r.target.value)} />
    <label class="lbl">Conformité</label>
    <div class="split"><button class="btn ${t.conform?"green":""}" onClick=${()=>i("conform")(!0)}>Conforme</button>
      <button class="btn ${t.conform?"":"redfill"}" onClick=${()=>i("conform")(!1)}>Refusée</button></div>
    <label class="lbl">Bon de livraison</label>
    <${ua} value=${t.photo} onChange=${i("photo")} label="Photo du bon" />
    <${V}><button class="btn brand block big" disabled=${n||!t.supplier.trim()} onClick=${async()=>{await l(()=>k("/receptions",t),"R\xE9ception enregistr\xE9e")&&B("/hygiene")}}>Enregistrer</button><//>
  </div>`}function cs(){let{data:e,error:t,reload:a}=P("/punches/pending",{poll:2e4}),[n,l]=S(),[i,r]=y(null);if(!e)return G(e,t,a);let d=async()=>{let c=rt(i.p.in_at,i.in);await l(()=>k(`/punches/${i.p.id}/correct`,{in_at:c,out_at:rt(i.p.in_at,i.out,c),break_min:Number(i.br),reason:i.reason}),"Corrig\xE9 et valid\xE9")&&(r(null),a())};return s`<div class="app nonav" style="padding:0">
    <${D} backTo="/" title="Dépointages à valider" sub=${`${e.length} en attente`} right=${s`<a class="link" href="#/heures">Heures</a>`} />
    ${!e.length&&s`<div class="card empty">Tout est validé.</div>`}
    ${e.map(c=>s`<div class="card">
      <div style="display:flex;gap:12px;align-items:center"><${z} name=${c.name} small />
        <div class="grow"><div class="t">${c.name}</div><div class="s">${c.post||""} · ${N(c.in_at)}</div></div><b>${L(c.duration)}</b></div>
      <div class="s" style="margin:10px 0">${M(c.in_at)} → ${M(c.out_at)} · pause ${c.break_min} min · ${c.source}</div>
      <div style="display:flex;gap:8px;margin-bottom:10px">${[c.photo_in,c.photo_out].filter(Boolean).map(p=>s`<a href=${`/api/files/${p}`} target="_blank" rel="noopener"><img src=${`/api/files/${p}`} alt="Photo de pointage" style="width:64px;height:64px;object-fit:cover;border-radius:10px" /></a>`)}</div>
      <div class="split"><button class="btn small" onClick=${()=>r({p:c,in:ot(c.in_at),out:ot(c.out_at),br:c.break_min,reason:""})}>Corriger</button>
        <button class="btn small green" disabled=${n} onClick=${async()=>{await l(()=>k(`/punches/${c.id}/validate`))&&a()}}><${m} n="check" s=${18} />Valider</button></div>
    </div>`)}
    ${e.length>1&&s`<${V}><button class="btn dark block big" disabled=${n} onClick=${async()=>{await l(()=>k("/punches/validate-all"),"Tout est valid\xE9")&&a()}}>Tout valider (${e.length})</button><//>`}
    ${i&&s`<${Y} onClose=${()=>r(null)}>
      <h3>Corriger · ${i.p.name}</h3>
      <div class="split"><div><label class="lbl">Arrivée</label><input class="input" type="time" value=${i.in} onInput=${c=>r({...i,in:c.target.value})} /></div>
        <div><label class="lbl">Départ</label><input class="input" type="time" value=${i.out} onInput=${c=>r({...i,out:c.target.value})} /></div></div>
      <label class="lbl">Pause (minutes)</label><input class="input" type="number" min="0" value=${i.br} onInput=${c=>r({...i,br:c.target.value})} />
      <label class="lbl">Motif (obligatoire, tracé)</label>
      <${O} options=${["Pause","Oubli de pointage","D\xE9part anticip\xE9"]} value=${i.reason} onChange=${c=>r({...i,reason:c})} />
      <input class="input" style="margin-top:8px" placeholder="Autre motif" value=${i.reason} onInput=${c=>r({...i,reason:c.target.value})} />
      <button class="btn brand block" style="margin-top:16px" disabled=${n||!i.reason.trim()} onClick=${d}>Corriger et valider</button>
    <//>`}
  </div>`}function us(){let e=w.me,{data:t,error:a,reload:n}=P("/team",{poll:3e4}),[l,i]=y(null),[r,d]=y(null),[c,p]=S(),o=e.est.settings.posts||["Bar","Salle","Cuisine","Plonge"],b=e.member.role==="owner",$=F(e),{data:u}=P($&&te(e)?"/overtime":null),g=Object.fromEntries((u?.rows||[]).map(_=>[_.member_id,_]));if(!t)return G(t,a,n);let v=b?["employee","extra","manager","hr","owner"]:["employee","extra"],h=async _=>{let f=await p(()=>k("/team/invite",{role:l.role,post:l.post,phone:_||void 0}),_?"Invitation envoy\xE9e par SMS":null);f&&i({...l,...f})},x=async()=>{let _={post:r.post,role:r.role,favorite:r.favorite,weekly_hours:r.role==="extra"||r.weekly_hours===""||r.weekly_hours==null?null:Number(r.weekly_hours)};if(r.pin){if(!/^\d{4}$/.test(r.pin))return T("Le PIN fait 4 chiffres",!0);_.pin=r.pin}await p(()=>U(`/team/${r.id}`,{method:"PATCH",body:_}),"Enregistr\xE9")&&(d(null),n())},E=t.filter(_=>_.active);return s`
    <${D} title="Équipe" backTo="/menu" sub=${`Pr\xE9sents : ${E.filter(_=>_.status!=="off").length} sur ${E.length}`}
      right=${$&&s`<button class="iconbtn dark" aria-label="Inviter" onClick=${()=>i({role:"employee",post:o[0]})}><${m} n="userplus" /></button>`} />
    <div class="card flush">${t.map(_=>s`<button class="row" style="width:100%;text-align:left;background:none;border-left:0;border-right:0;border-top:0;cursor:pointer;${_.active?"":"opacity:.5"}"
      onClick=${()=>$&&d({..._,pin:"",favorite:!!_.favorite,weekly_hours:_.weekly_hours??""})}>
      <${z} name=${_.name} small grey=${_.status==="off"} />
      <div class="grow"><div class="t">${_.name||_.phone}${_.favorite?" \u2605":""}</div><div class="s">${Z[_.role]}${_.post?` \xB7 ${_.post}`:""}${_.has_pin?"":" \xB7 sans PIN"}${_.active?"":" \xB7 retir\xE9"}</div></div>
      <span style="display:flex;flex-direction:column;gap:4px;align-items:flex-end"><span class="badge ${Ee[_.status][0]}">${Ee[_.status][1]}</span><${he} row=${g[_.id]} short /></span></button>`)}</div>

    ${l&&s`<${Y} onClose=${()=>i(null)}>
      <h3>Inviter dans l'équipe</h3>
      <label class="lbl">Rôle</label><${O} options=${v.map(_=>({v:_,l:Z[_]}))} value=${l.role} onChange=${_=>i({role:_,post:l.post})} />
      <label class="lbl">Poste</label><${O} options=${o} value=${l.post} onChange=${_=>i({role:l.role,post:_})} />
      ${l.link?s`<div style="display:flex;gap:14px;align-items:center;margin-top:16px"><div class="qr" dangerouslySetInnerHTML=${{__html:l.qr}}></div>
          <div class="s">Faites scanner ce QR code, ou partagez le lien.</div></div>
        <button class="btn block" style="margin-top:12px" onClick=${()=>navigator.share?navigator.share({title:"Rushly",url:l.link}).catch(()=>{}):navigator.clipboard.writeText(l.link).then(()=>T("Lien copi\xE9"))}><${m} n="copy" s=${18} />Partager le lien</button>
        <label class="lbl">Ou par SMS</label>
        <div style="display:flex;gap:8px"><input class="input" type="tel" placeholder="06 12 34 56 78" value=${l.phone||""} onInput=${_=>i({...l,phone:_.target.value})} />
          <button class="btn dark" disabled=${c||!l.phone} onClick=${()=>h(l.phone)}><${m} n="send" s=${18} /></button></div>`:s`<button class="btn brand block" style="margin-top:16px" disabled=${c} onClick=${()=>h()}>Créer le lien d'invitation</button>`}
    <//>`}

    ${r&&s`<${Y} onClose=${()=>d(null)}>
      <h3>${r.name}</h3><div class="s">${r.phone}</div>
      ${b&&r.id!==e.member.id&&s`<label class="lbl">Rôle</label><${O} options=${v.map(_=>({v:_,l:Z[_]}))} value=${r.role} onChange=${_=>d({...r,role:_})} />`}
      <label class="lbl">Poste</label><${O} options=${["",...o].map(_=>({v:_,l:_||"Aucun"}))} value=${r.post} onChange=${_=>d({...r,post:_})} />
      ${r.role!=="extra"&&s`<label class="lbl">Contrat (heures par semaine)</label>
      <input class="input" type="number" min="0" max="60" step="0.5" placeholder=${`${e.est.settings.contract_hours??35} (par d\xE9faut)`} value=${r.weekly_hours} onInput=${_=>d({...r,weekly_hours:_.target.value})} />
      ${g[r.id]&&s`<div class="s" style="margin-top:6px">Ce mois : ${L(g[r.id].worked_ms)} travaillées · <${he} row=${g[r.id]} /></div>`}`}
      <label class="lbl">Nouveau code PIN (tablette)</label>
      <input class="input" inputmode="numeric" maxlength="4" placeholder=${r.has_pin?"\u2022\u2022\u2022\u2022 (inchang\xE9)":"4 chiffres"} value=${r.pin} onInput=${_=>d({...r,pin:_.target.value.replace(/\D/g,"")})} />
      ${r.role==="extra"&&s`<label class="switch" style="padding:14px 0"><span>Extra favori (prévenu en premier)</span><input type="checkbox" checked=${r.favorite} onChange=${_=>d({...r,favorite:_.target.checked})} /></label>`}
      <button class="btn brand block" style="margin-top:16px" disabled=${c} onClick=${x}>Enregistrer</button>
      ${r.role!=="owner"&&s`<button class="btn block redo" style="margin-top:10px" disabled=${c} onClick=${async()=>{r.active&&!confirm(`Retirer ${r.name} de l'\xE9quipe ? Son historique est conserv\xE9.`)||await p(()=>U(`/team/${r.id}`,{method:"PATCH",body:{active:!r.active}}))&&(d(null),n())}}>${r.active?"Retirer de l'\xE9quipe":"R\xE9int\xE9grer dans l'\xE9quipe"}</button>`}
    <//>`}`}async function ps(){try{let e=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:480}}),t=document.createElement("video");t.srcObject=e,t.muted=!0,t.playsInline=!0,await t.play(),await new Promise(n=>setTimeout(n,400));let a=document.createElement("canvas");return a.width=t.videoWidth,a.height=t.videoHeight,a.getContext("2d").drawImage(t,0,0),e.getTracks().forEach(n=>n.stop()),a.toDataURL("image/jpeg",.7)}catch{return}}function Wt(){let{data:e,reload:t}=P("/tablet/board",{poll:15e3}),[a,n]=y(Date.now()),[l,i]=y(null),[r,d]=y(""),[c,p]=y(!1),[o,b]=S(),$=w.me.est;j(()=>{let f=setInterval(()=>n(Date.now()),1e4);return()=>clearInterval(f)},[]);let u=()=>{i(null),d("")};j(()=>{if(!l)return;let f=setTimeout(u,45e3);return()=>clearTimeout(f)},[l,r]);let g=f=>d(H=>f==="<"?H.slice(0,-1):H.length<4?H+f:H),v=async f=>{let H=f==="break"?void 0:await ps(),A=await b(()=>k("/punch",{member_id:l.id,pin:r,action:f,photo:H}));A?(T(A.message),u(),t()):d("")},h=async f=>{let H=await b(()=>k("/tablet/actor",{member_id:l.id,pin:r}));if(!H)return d("");se({actor:{token:H.actor,name:l.name,until:Date.now()+5*6e4}}),u(),B(f)},x=async()=>{await b(()=>k("/tablet/exit",{member_id:l.id,pin:r}))?(se({actor:null}),location.hash="#/",location.reload()):d("")},E=(e||[]).filter(f=>!c||["owner","manager"].includes(f.role)),_=new Date(a);return s`<div class="tablet" style="padding:24px">
    <div>
      <div class="kicker">${$.name} · ${ve(a)}</div>
      <div class="clock">${String(_.getHours()).padStart(2,"0")}:${String(_.getMinutes()).padStart(2,"0")}</div>
      <div class="s" style="margin-bottom:18px">${c?"Un manager tape son code pour quitter le mode tablette":"Touchez votre nom puis tapez votre code"}</div>
      ${E.map(f=>s`<button class="person ${l?.id===f.id?"on":""}" onClick=${()=>{i(f),d("")}}>
        <${z} name=${f.name} small grey=${f.status==="off"} />
        <div class="grow"><div class="t">${f.name}</div><div class="s">${f.post||Z[f.role]}</div></div>
        <span class="badge ${Ee[f.status][0]}">${f.status==="off"?"Absent":`${Ee[f.status][1]} \xB7 ${M(f.since)}`}</span></button>`)}
      <button class="link" style="margin-top:12px;background:none;border:0;cursor:pointer" onClick=${()=>{p(!c),u()}}>${c?"Annuler":"Quitter le mode tablette"}</button>
    </div>
    <div class="card" style="align-self:start">
      ${l?s`
        <h3 style="text-align:center">${l.name}</h3>
        <div class="pins" aria-label=${`${r.length} chiffres saisis`}>${[0,1,2,3].map(f=>s`<i class=${f<r.length?"on":""}></i>`)}</div>
        ${r.length<4?s`<div class="pad">${["1","2","3","4","5","6","7","8","9","C","0","<"].map(f=>s`<button class=${f==="C"||f==="<"?"txt":""}
            aria-label=${f==="<"?"Effacer":f==="C"?"Annuler":f} onClick=${()=>f==="C"?u():g(f)}>${f==="<"?"\u232B":f==="C"?"Annuler":f}</button>`)}</div>`:c?s`<button class="btn dark block big" disabled=${o} onClick=${x}>Quitter le mode tablette</button>`:s`<div style="display:grid;gap:10px">
          ${l.status==="off"&&s`<button class="btn green block big" disabled=${o} onClick=${()=>v("in")}>Arrivée</button>`}
          ${l.status!=="off"&&s`<button class="btn block big" disabled=${o} onClick=${()=>v("break")}>${l.status==="pause"?"Fin de pause":"Pause"}</button>
            <button class="btn dark block big" disabled=${o} onClick=${()=>v("out")}>Départ</button>`}
          <div class="split"><button class="btn" disabled=${o} onClick=${()=>h("/taches")}><${m} n="tasks" />Tâches</button>
            <button class="btn brand" disabled=${o} onClick=${()=>h("/signaler")}><${m} n="alert" />Signaler</button></div>
          <button class="btn small" onClick=${u}>Annuler</button></div>`}`:s`<div class="empty" style="padding:40px 0"><${m} n="tablet" s=${40} /><p>Choisissez votre nom</p></div>`}
    </div>
  </div>`}function Gt(){let{data:e,error:t,reload:a}=P("/extras",{poll:3e4}),n=F(w.me);if(!e)return G(e,t,a);let l=e.pool.flatMap(i=>i.docs.expiring.map(r=>({...r,name:i.name,id:i.id})));return s`
    <${D} title="Extras" sub=${`${e.pool.length} dans le vivier \xB7 ${e.favorites} favori${e.favorites>1?"s":""}`}
      right=${n&&s`<a class="iconbtn" href="#/messages" aria-label="Messages"><${m} n="msg" /></a>`} />
    ${n&&s`<a class="btn brand block big" style="margin-bottom:12px" href="#/extras/dispo"><${m} n="send" />Qui est dispo ?</a>`}
    ${l.length>0&&s`<div class="card amberbg">${l.map(i=>s`<a href=${`#/extras/${i.id}`} class="t" style="display:flex;gap:8px;align-items:center;text-decoration:none;margin:4px 0;font-size:15px">
      <${m} n="excl" /> ${i.type} de ${i.name} expire le ${N(me(i.expires))}</a>`)}</div>`}
    ${e.requests.length>0&&s`<div class="sec">Demandes en cours</div><div class="card flush">${e.requests.map(i=>s`<a class="row" href=${`#/extras/demande/${i.id}`}>
      <div class="tile ${i.status==="pourvue"?"green":"brand"}"><${m} n="calendar" /></div>
      <div class="grow"><div class="t">${Pe(i)}</div><div class="s">${i.confirmed.length}/${i.count} confirmé${i.count>1?"s":""}${i.confirmed.length?` \xB7 ${i.confirmed.map(r=>r.name).join(", ")}`:""}${i.pending?` \xB7 ${i.pending} \xE0 confirmer`:""}${i.waitlist?` \xB7 ${i.waitlist} en attente`:""}${i.mode==="favorites"?" \xB7 favoris d'abord":""}</div></div>
      <${m} n="chev" /></a>`)}</div>`}
    <div class="sec">Vivier</div>
    ${e.pool.length?s`<div class="card flush">${e.pool.map(i=>s`<a class="row" href=${`#/extras/${i.id}`}>
      <${z} name=${i.name} small />
      <div class="grow"><div class="t">${i.name}${i.favorite?" \u2605":""}</div><div class="s">${i.post||"Extra"} · ${i.missions} mission${i.missions>1?"s":""}</div></div>
      ${ft(i.docs)}</a>`)}</div>`:s`<div class="card empty">Aucun extra. Invitez-en depuis Équipe avec le rôle « Extra ».${n&&s` <a class="link" href="#/equipe">Inviter</a>`}</div>`}`}function $s(){let e=w.me.est.settings.posts||["Bar","Salle","Cuisine","Plonge"],[t,a]=y({date:R(),start:"19:00",end:"23:30",post:e[0],count:1,note:"",mode:"favorites"}),[n,l]=S(),i=d=>c=>a({...t,[d]:c}),r=w.me.est.settings.favorites_delay_min;return s`<div class="app nonav" style="padding:0">
    <${D} close backTo="/extras" title="Qui est dispo ?" />
    <label class="lbl">Quand ?</label>
    <input class="input" type="date" min=${R()} value=${t.date} onInput=${d=>i("date")(d.target.value)} />
    <div class="split" style="margin-top:8px"><input class="input" type="time" aria-label="Début" value=${t.start} onInput=${d=>i("start")(d.target.value)} />
      <input class="input" type="time" aria-label="Fin" value=${t.end} onInput=${d=>i("end")(d.target.value)} /></div>
    <label class="lbl">Poste</label><${O} options=${e} value=${t.post} onChange=${i("post")} />
    <label class="lbl">Combien ?</label>
    <div class="stepper"><button aria-label="Moins" onClick=${()=>i("count")(Math.max(1,t.count-1))}>−</button><div class="val">${t.count}</div><button aria-label="Plus" onClick=${()=>i("count")(t.count+1)}>+</button></div>
    <label class="lbl">Tarif ou note (facultatif)</label>
    <input class="input" placeholder="15 €/h, tenue noire…" value=${t.note} onInput=${d=>i("note")(d.target.value)} />
    <label class="lbl">Envoyer à</label>
    <button class="radio ${t.mode==="favorites"?"on":""}" onClick=${()=>i("mode")("favorites")}><i></i><div><b>Favoris d'abord</b><div class="s">Tout le vivier après ${r} min sans réponse</div></div></button>
    <button class="radio ${t.mode==="all"?"on":""}" onClick=${()=>i("mode")("all")}><i></i><div><b>Tout le vivier</b><div class="s">Le premier « Oui » prend la place</div></div></button>
    <${V}><button class="btn brand block big" disabled=${n} onClick=${async()=>{let d=await l(()=>k("/dispo",t));d&&(T(`Demande envoy\xE9e \xE0 ${d.sent} extra${d.sent>1?"s":""}`),B(`/extras/demande/${d.id}`))}}><${m} n="send" />Envoyer la demande</button><//>
  </div>`}function vs({id:e}){let{data:t,error:a,reload:n}=P(`/dispo/${e}`,{poll:15e3}),[l,i]=S();if(!t)return G(t,a,n);let r=t.responses.filter(d=>d.status==="confirmed").length;return s`<div class="app nonav" style="padding:0">
    <${D} backTo="/extras" title=${Pe(t)} sub=${`${r}/${t.count} confirm\xE9${t.count>1?"s":""} \xB7 ${t.status}`} />
    ${t.note&&s`<div class="note">${t.note}</div>`}
    ${t.responses.length?s`<div class="card flush">${t.responses.map(d=>s`<div class="row">
      <${z} name=${d.name} small grey=${d.answer==="no"} />
      <div class="grow"><div class="t">${d.name}</div><div class="s">${d.answer==="yes"?"Oui":"Non"} · ${$e(d.at)}</div></div>
      ${["pending","waitlist"].includes(d.status)&&r<t.count&&t.status!=="annul\xE9e"?s`<button class="btn small green" disabled=${l} onClick=${async()=>{await i(()=>k(`/dispo/${t.id}/confirm`,{response_id:d.id}),"Mission confirm\xE9e")&&n()}}>Confirmer</button>`:s`<span class="badge ${dt[d.status][0]}">${dt[d.status][1]}</span>`}</div>`)}</div>`:s`<div class="card empty">Pas encore de réponse. Les extras ont reçu une notification.</div>`}
    ${t.status!=="annul\xE9e"&&s`<button class="btn block redo" style="margin-top:16px" disabled=${l} onClick=${async()=>{confirm("Annuler cette demande ? Les extras concern\xE9s seront pr\xE9venus.")&&await i(()=>k(`/dispo/${t.id}/cancel`),"Demande annul\xE9e")&&B("/extras")}}>Annuler la demande</button>`}
  </div>`}function ms({id:e}){let{data:t,error:a,reload:n}=P(`/extras/${e}`),[l,i]=S(),r=F(w.me);return t?s`<div class="app nonav" style="padding:0">
    <${D} backTo="/extras" title=${t.name} sub=${`${t.post||"Extra"} \xB7 ${t.phone}`}
      right=${r&&s`<a class="iconbtn" href=${`#/messages/${t.id}`} aria-label="Écrire"><${m} n="msg" /></a>`} />
    ${r&&s`<label class="card switch" style="border-bottom:1px solid var(--line)"><span><b>Favori</b><div class="s">Prévenu en premier</div></span>
      <input type="checkbox" checked=${t.favorite} onChange=${async d=>{await i(()=>U(`/team/${t.id}`,{method:"PATCH",body:{favorite:d.target.checked}}))&&n()}} /></label>`}
    <div class="sec">Dossier · ${t.docs.count}/${t.docs.total} ${ft(t.docs)}</div>
    ${t.docs.missing.length>0&&s`<div class="note">Manquant : ${t.docs.missing.join(", ")}</div>`}
    ${t.can_files?s`${t.docs.docs.length>0&&s`<div class="card flush">${t.docs.docs.map(d=>s`<a class="row" href=${`/api/files/${d.file_id}`} target="_blank" rel="noopener">
        <div class="tile dark"><${m} n="file" /></div><div class="grow"><div class="t">${d.label}</div><div class="s">Déposé ${N(d.uploaded_at)}${d.expires?` \xB7 expire le ${N(me(d.expires))}`:""}</div></div><${m} n="chev" /></a>`)}</div>
        <a class="btn block" href=${`/api/extras/${t.id}/zip`}><${m} n="download" />Télécharger le dossier (ZIP)</a>`}`:s`<div class="s">Les pièces du dossier sont visibles par la direction et la RH uniquement.</div>`}
    ${r&&!t.docs.complete&&s`<button class="btn block" style="margin-top:10px" disabled=${l} onClick=${()=>i(()=>k(`/extras/${t.id}/remind`),"Relance envoy\xE9e")}><${m} n="bell" />Relancer pour compléter</button>`}
    <div class="sec">Missions · ${t.missions.length}</div>
    ${t.missions.length?s`<div class="card flush">${t.missions.map(d=>s`<div class="row"><div class="grow"><div class="t">${Pe(d)}</div>
      <div class="s">${d.status==="annul\xE9e"?"Annul\xE9e":d.punches.map(c=>`${M(c.in_at)} \u2192 ${c.out_at?M(c.out_at):"\u2026"}${c.out_at?` \xB7 ${L(c.out_at-c.in_at-c.break_min*6e4)}`:""}`).join(", ")||"Pas de pointage"}</div></div></div>`)}</div>`:s`<div class="card empty">Aucune mission pour l'instant.</div>`}
  </div>`:G(t,a,n)}function bs(){let{data:e,error:t,reload:a}=P("/messages",{poll:3e4});return e?s`<div class="app nonav" style="padding:0">
    <${D} backTo="/extras" title="Messages extras" />
    <div class="card flush">${e.map(n=>s`<a class="row" href=${`#/messages/${n.thread}`}>
      ${n.thread==="pool"?s`<div class="tile brand"><${m} n="users" /></div>`:s`<${z} name=${n.name} small />`}
      <div class="grow"><div class="t">${n.name}</div><div class="s">${n.last?`${n.last.text.slice(0,60)} \xB7 ${$e(n.last.at)}`:"Aucun message"}</div></div><${m} n="chev" /></a>`)}</div>
  </div>`:G(e,t,a)}function gs({thread:e}){let t=w.me,{data:a,error:n,reload:l}=P(`/messages/${e}`,{poll:8e3}),[i,r]=y(""),[d,c]=S(),p=vt();j(()=>p.current?.scrollIntoView({block:"nearest"}),[a?.length]);let o=e!=="pool"||F(t),b=async $=>{$.preventDefault(),i.trim()&&await c(()=>k(`/messages/${e}`,{text:i}))&&(r(""),l())};return s`<div class="app nonav" style="padding:0">
    <${D} backTo=${t.member.role==="extra"?"/demandes":"/messages"} title=${e==="pool"?"Annonces du vivier":t.member.role==="extra"?t.est.name:"Conversation"} />
    ${a?a.length?a.map($=>s`<div class="msg ${$.from_id===t.member.id?"me":""}">${$.from_id!==t.member.id&&s`<div class="s"><b>${$.name}</b></div>`}${$.text}<div class="s">${$e($.at)}</div></div>`):s`<div class="card empty">Aucun message.</div>`:G(a,n,l)}
    <div ref=${p} style="scroll-margin-bottom:110px"></div>
    ${o&&s`<${V}><form style="display:flex;gap:8px" onSubmit=${b}>
      <input class="input" aria-label="Message" placeholder=${e==="pool"?"Annonce \xE0 tout le vivier\u2026":"Votre message\u2026"} value=${i} maxlength="500" onInput=${$=>r($.target.value)} />
      <button class="btn dark" disabled=${d||!i.trim()} aria-label="Envoyer"><${m} n="send" /></button></form><//>`}
  </div>`}function Qt(){let{data:e,error:t,reload:a}=P("/extra/home",{poll:2e4}),[n,l]=S();if(!e)return G(e,t,a);let i=async(d,c)=>{let p=await l(()=>k(`/dispo/${d.id}/answer`,{answer:c}));p&&(T({confirmed:"Mission confirm\xE9e !",pending:"R\xE9ponse envoy\xE9e, en attente de confirmation",waitlist:"Poste pris : vous \xEAtes en liste d'attente",declined:"R\xE9ponse envoy\xE9e"}[p.status]),a())},r=e.block_incomplete&&!e.docs.complete;return s`
    <${D} title="Demandes" kicker=${e.est.name} right=${s`<a class="iconbtn" href=${`#/messages/${w.me.member.id}`} aria-label="Écrire au manager"><${m} n="msg" /></a>`} />
    ${!e.docs.complete&&s`<a class="card amberbg" href="#/documents" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <${m} n="file" /><div class="grow"><b>Dossier incomplet · ${e.docs.count}/${e.docs.total}</b><div class="s">${r?"Compl\xE9tez-le pour pouvoir accepter des missions":`Manquant : ${e.docs.missing.join(", ")}`}</div></div><${m} n="chev" /></a>`}
    ${e.on_shift&&s`<a class="card dark" href="#/taches" style="display:flex;gap:12px;align-items:center;text-decoration:none"><${m} n="tasks" /><b style="flex:1">Vous êtes en service : voir les tâches</b><${m} n="chev" /></a>`}
    ${e.requests.length?e.requests.map(d=>s`<div class="card">
      <div class="kicker">${d.post}${d.count>1?` \xB7 ${d.count} places`:""}</div>
      <h3 style="margin:4px 0">${Ce(ve(me(d.date)))}</h3>
      <div class="s">${d.start} – ${d.end}${e.est.address?` \xB7 ${e.est.address}`:""}</div>
      ${d.note&&s`<div class="note" style="margin-top:10px">${d.note}</div>`}
      <div style="margin-top:14px">${d.my==="pending"?s`<span class="badge amber">En attente de confirmation</span>`:d.my==="waitlist"?s`<span class="badge">Liste d'attente</span>`:d.status==="pourvue"?s`<span class="badge">Poste pourvu</span>`:s`<div class="split"><button class="btn" disabled=${n} onClick=${()=>i(d,"no")}>Non</button>
          <button class="btn green" disabled=${n||r} onClick=${()=>i(d,"yes")}>Oui, je suis dispo</button></div>`}
      ${["pending","waitlist"].includes(d.my)&&s`<button class="link" style="background:none;border:0;margin-left:10px;cursor:pointer" onClick=${async()=>{confirm("Retirer votre r\xE9ponse ?")&&await l(()=>k(`/dispo/${d.id}/withdraw`))&&a()}}>Retirer</button>`}</div>
    </div>`):s`<div class="card empty">Aucune demande pour l'instant. Vous recevrez une notification dès qu'on a besoin de vous.</div>`}
    <a class="row card" href="#/messages/pool" style="margin-top:12px"><div class="tile brand"><${m} n="users" /></div><div class="grow"><div class="t">Annonces de l'établissement</div></div><${m} n="chev" /></a>`}function hs(){let{data:e,error:t,reload:a}=P("/extra/missions"),[n,l]=S();if(!e)return G(e,t,a);let i=R(),r=e.filter(p=>p.date>=i).reverse(),d=e.filter(p=>p.date<i),c=(p,o)=>s`<div class="row"><div class="tile ${o?"brand":"dark"}"><${m} n="calendar" /></div>
    <div class="grow"><div class="t">${Pe(p)}</div><div class="s">${p.punches.length?p.punches.map(b=>`${M(b.in_at)} \u2192 ${b.out_at?M(b.out_at):"\u2026"}${b.out_at?` \xB7 ${L(b.out_at-b.in_at-b.break_min*6e4)}${b.status==="validated"?" \xB7 valid\xE9":""}`:""}`).join(", "):o?"Confirm\xE9e":"Pas de pointage"}</div></div>
    ${o&&!p.punches.length&&s`<button class="btn small" disabled=${n} onClick=${async()=>{confirm("Vous d\xE9sister de cette mission ? Le manager sera pr\xE9venu.")&&await l(()=>k(`/dispo/${p.id}/withdraw`),"D\xE9sistement envoy\xE9")&&a()}}>Se désister</button>`}</div>`;return s`
    <${D} title="Missions" />
    <div class="sec">À venir · ${r.length}</div>
    ${r.length?s`<div class="card flush">${r.map(p=>c(p,!0))}</div>`:s`<div class="card empty">Aucune mission à venir.</div>`}
    <div class="sec">Historique · ${d.length}</div>
    ${d.length?s`<div class="card flush">${d.map(p=>c(p,!1))}</div>`:s`<div class="card empty">Pas encore de mission.</div>`}`}function fs(){let{data:e,error:t,reload:a}=P("/me/documents"),[n,l]=S(),[i,r]=y(null);if(!e)return G(e,t,a);let d=o=>["identite","sejour"].includes(o),c=async(o,b)=>{let $=await bt({accept:"image/*,application/pdf",camera:!1});$&&await l(()=>k("/me/documents",{type:o,expires:b,dataUrl:$.dataUrl,name:$.name}),"Document enregistr\xE9")&&(r(null),a())},p=Object.entries(e.types).filter(([o])=>o!=="sejour"||!e.sejour_na);return s`
    <${D} title="Mon dossier" sub=${e.complete?"Complet \xB7 r\xE9utilis\xE9 pour chaque mission":`${e.count}/${e.total} \xB7 manquant : ${e.missing.join(", ")}`} />
    <div class="card flush">${p.map(([o,b])=>{let $=e.docs.filter(g=>g.type===o),u=$.length&&$.every(g=>g.expires&&g.expires<R());return s`<div class="row"><div class="tile ${$.length&&!u?"green":"dark"}"><${m} n=${$.length&&!u?"check":"file"} /></div>
        <div class="grow"><div class="t">${b}</div>
          ${$.length?$.map(g=>s`<div class="s ${u?"red":""}"><a href=${`/api/files/${g.file_id}`} target="_blank" rel="noopener">Voir</a> · ${N(g.uploaded_at)}${g.expires?` \xB7 expire ${N(me(g.expires))}`:""}
            ${" \xB7 "}<button class="link" style="background:none;border:0;padding:0;cursor:pointer" onClick=${async()=>{confirm("Supprimer ce document ?")&&await l(()=>U(`/me/documents/${g.id}`,{method:"DELETE"}))&&a()}}>Supprimer</button></div>`):s`<div class="s">À déposer</div>`}</div>
        <button class="btn small" disabled=${n} onClick=${()=>d(o)?r({type:o,expires:""}):c(o)}>${$.length&&o!=="contrat"?"Remplacer":"Ajouter"}</button></div>`})}</div>
    <label class="card switch"><span>Je suis citoyen(ne) de l'UE (pas de titre de séjour)</span>
      <input type="checkbox" checked=${e.sejour_na} onChange=${async o=>{await l(()=>k("/me/documents/sejour",{na:o.target.checked}))&&a()}} /></label>
    <div class="s" style="margin:12px 2px">Vos documents sont chiffrés et visibles uniquement par la direction et la RH des établissements où vous travaillez. Ils sont supprimés automatiquement après ${e.retention_months} mois sans mission, et vous pouvez tout supprimer à tout moment.</div>
    ${e.docs.length>0&&s`<button class="btn block redo" disabled=${n} onClick=${async()=>{confirm("Supprimer d\xE9finitivement tout votre dossier ? Cette action est irr\xE9versible.")&&await l(()=>U("/me/documents",{method:"DELETE"}),"Dossier supprim\xE9")&&a()}}>Supprimer tout mon dossier</button>`}
    ${i&&s`<${Y} onClose=${()=>r(null)}>
      <h3>${e.types[i.type]}</h3>
      <label class="lbl">Date d'expiration</label>
      <input class="input" type="date" value=${i.expires} onInput=${o=>r({...i,expires:o.target.value})} />
      <button class="btn brand block" style="margin-top:16px" disabled=${n||!i.expires} onClick=${()=>c(i.type,i.expires)}><${m} n="camera" />Choisir le fichier</button>
    <//>`}`}var G,rt,ot,Ee,ft,Pe,dt;G=(e,t,a)=>t?s`<${q} error=${t} reload=${a} />`:s`<${I} />`;rt=(e,t,a)=>{let n=new Date(`${R(e)}T${t}`).getTime();return a&&n<=a&&(n+=864e5),n},ot=e=>new Date(e).toTimeString().slice(0,5);Ee={present:["green","Pr\xE9sent"],pause:["amber","En pause"],off:["","Absent"]};ft=e=>s`<span class="badge ${e.complete?"green":"amber"}">${e.complete?"Complet":`Dossier ${e.count}/${e.total}`}</span>`,Pe=e=>`${Ce(N(me(e.date)))} \xB7 ${e.start} \u2013 ${e.end} \xB7 ${e.post}`;dt={confirmed:["green","Confirm\xE9"],pending:["amber","\xC0 confirmer"],waitlist:["","Liste d'attente"],declined:["red","Non"],cancelled:["","D\xE9sist\xE9"]};function Jt({invite:e}){let[t,a]=y("phone"),[n,l]=y(""),[i,r]=y(""),[d,c]=y(""),[p,o]=S(),{data:b,error:$}=P(e?`/invite/${e}`:null),u=vt();j(()=>{t==="code"&&u.current?.focus()},[t]);let g=async h=>{h?.preventDefault();let x=await o(()=>k("/auth/send",{phone:n}));x&&(a("code"),x.devCode&&(c(x.devCode),T(`Mode test : code ${x.devCode}`)))},v=async h=>{h?.preventDefault();let x=await o(()=>k("/auth/verify",{phone:n,code:d,invite:e,name:i||void 0}));x&&(await X(),B(x.needsSetup?"/creer":x.needsName?"/moi?nom=1":"/"))};return s`<div class="app nonav">
    <div style="margin:40px 0 28px"><div class="kicker" style="color:var(--brand);font-size:15px">Rushly</div>
      <h1>${e?b?`Rejoindre ${b.est_name}`:"Invitation":"Connexion"}</h1>
      <div class="sub">${e?b?`${b.by?`${b.by} vous invite`:"Vous \xEAtes invit\xE9(e)"} comme ${Z[b.role].toLowerCase()}${b.post?` \xB7 ${b.post}`:""}`:$?.message||"":"Le service, sans papier ni groupe WhatsApp."}</div></div>
    ${t==="phone"?s`<form onSubmit=${g}>
      ${e&&s`<label class="lbl">Prénom et nom</label><input class="input" autocomplete="name" value=${i} onInput=${h=>r(h.target.value)} placeholder="Sarah Martin" />`}
      <label class="lbl">Numéro de téléphone</label>
      <input class="input strong" type="tel" autocomplete="tel" inputmode="tel" value=${n} onInput=${h=>l(h.target.value)} placeholder="06 12 34 56 78" />
      <button class="btn brand block big" style="margin-top:20px" disabled=${p||n.replace(/\D/g,"").length<9||e&&!b}>Recevoir un code par SMS</button>
    </form>`:s`<form onSubmit=${v}>
      <label class="lbl">Code reçu au ${n}</label>
      <input ref=${u} class="input strong" style="text-align:center;letter-spacing:.4em;font-size:28px" inputmode="numeric" autocomplete="one-time-code" maxlength="6"
        value=${d} onInput=${h=>c(h.target.value.replace(/\D/g,""))} aria-label="Code à 6 chiffres" />
      <button class="btn brand block big" style="margin-top:20px" disabled=${p||d.length!==6}>Valider</button>
      <div class="split" style="margin-top:12px"><button type="button" class="btn small" onClick=${()=>a("phone")}>Changer de numéro</button>
        <button type="button" class="btn small" disabled=${p} onClick=${g}>Renvoyer le code</button></div>
    </form>`}
    <div class="s" style="margin-top:28px">Votre numéro sert uniquement à vous connecter. Aucun mot de passe à retenir.</div>
  </div>`}function xa(){let e=w.me,[t,a]=y({name:e?.user?.name||"",estName:"",address:""}),[n,l]=S(),i=r=>d=>a({...t,[r]:d.target.value});return s`<div class="app nonav">
    <${D} kicker="Bienvenue" title="Votre établissement" sub="30 jours d'essai gratuit de l'offre Pro, sans carte bancaire." />
    <label class="lbl">Votre prénom et nom</label><input class="input" value=${t.name} onInput=${i("name")} autocomplete="name" />
    <label class="lbl">Nom de l'établissement</label><input class="input strong" value=${t.estName} onInput=${i("estName")} placeholder="Le Comptoir" />
    <label class="lbl">Adresse</label><input class="input" value=${t.address} onInput=${i("address")} placeholder="12 rue de la Paix, Lyon" autocomplete="street-address" />
    <${V} hint="Vous pourrez inviter votre équipe juste après."><button class="btn brand block big" disabled=${n||!t.name.trim()||!t.estName.trim()}
      onClick=${async()=>{await l(()=>k("/setup",t))&&(await X(),B("/"))}}>Créer mon établissement</button><//>
    ${e?.est&&s`<button class="btn block" style="margin-top:16px" onClick=${()=>B("/")}>Annuler</button>`}
  </div>`}function _s(){let e=w.me,t=te(e),[a,n]=S(),l=(r,d,c,p="dark")=>s`<a class="card" href=${r} style="text-decoration:none;margin:0"><div class="tile ${p}"><${m} n=${d} /></div><div class="t" style="margin-top:10px">${c}</div></a>`,i=async()=>{if(!e.member.has_pin)return T("D\xE9finissez d'abord votre code PIN dans Mon profil : il sert \xE0 quitter le mode tablette.",!0);confirm("Passer cet appareil en tablette partag\xE9e ? Votre session sera ferm\xE9e sur cet appareil.")&&await n(()=>k("/tablet/enable"))&&(location.hash="#/",location.reload())};return s`
    <${D} backTo="/" title=${e.est.name} sub=${`${Z[e.member.role]} \xB7 offre ${e.est.plan==="pro"?"Pro":"Essentiel"}${e.est.sub_status==="trial"?` \xB7 essai jusqu'au ${N(e.est.trial_ends)}`:""}`} />
    <div class="grid2">
      ${t&&l("#/hygiene","thermo","Hygi\xE8ne","brand")}
      ${l("#/equipe","users","\xC9quipe","blue")}
      ${l("#/infos","info","Infos du jour","green")}
      ${l("#/modeles","list","Checklists")}
      ${t&&l("#/depointages","clock","D\xE9pointages")}
      ${t&&l("#/heures","calendar","Heures")}
      ${l("#/conges","sun","Cong\xE9s","green")}
      ${e.est.settings.points_enabled&&l("#/classement","trophy","Classement","amber")}
      ${t&&l("#/extras","userplus","Extras","brand")}
      ${l("#/historique","file","Historique")}
    </div>
    <div class="card flush" style="margin-top:16px">
      <button class="row" style=${ye} disabled=${a} onClick=${i}><${m} n="tablet" /><div class="grow t">Mode tablette partagée</div><${m} n="chev" /></button>
      <a class="row" href="#/notifications"><${m} n="bell" /><div class="grow t">Notifications${e.unread?` (${e.unread})`:""}</div><${m} n="chev" /></a>
      <a class="row" href="#/reglages"><${m} n="gear" /><div class="grow t">Réglages</div><${m} n="chev" /></a>
      ${e.member.role==="owner"&&s`<a class="row" href="#/abonnement"><${m} n="card" /><div class="grow t">Abonnement</div><${m} n="chev" /></a>`}
      <a class="row" href="#/moi"><${m} n="user" /><div class="grow t">Mon profil</div><${m} n="chev" /></a>
    </div>`}function xs(){let{data:e,reload:t}=P("/punch/me"),[a,n]=S();if(!e||!e.pro||!e.phone_punch)return null;let l=async r=>{let d=await new Promise(p=>{if(!navigator.geolocation)return p(null);navigator.geolocation.getCurrentPosition(o=>p(o.coords),()=>p(null),{enableHighAccuracy:!0,timeout:1e4})}),c=await n(()=>k("/punch",{action:r,lat:d?.latitude,lng:d?.longitude}));c&&(T(c.message),t())},i=e.open;return s`<div class="card"><h3>Pointage</h3>
    <div class="s" style="margin-bottom:12px">${i?`${i.break_start?"En pause":"Point\xE9(e)"} depuis ${M(i.break_start||i.in_at)} \xB7 ${L(Date.now()-i.in_at-i.break_min*6e4)} travaill\xE9es`:"Pas encore point\xE9(e)"}</div>
    ${i?s`<div class="split"><button class="btn" disabled=${a} onClick=${()=>l("break")}>${i.break_start?"Fin de pause":"Pause"}</button>
        <button class="btn dark" disabled=${a} onClick=${()=>l("out")}>Départ</button></div>`:s`<button class="btn green block" disabled=${a} onClick=${()=>l("in")}><${m} n="clock" />Pointer mon arrivée</button>`}
  </div>`}function ys(){let e=w.me,[t,a]=y(localStorage.getItem(Re)||"auto"),n=$=>{a($),$==="auto"?localStorage.removeItem(Re):localStorage.setItem(Re,$),document.documentElement.dataset.theme=$==="auto"?matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light":$},[l,i]=y(e.user?.name||""),[r,d]=y(""),[c,p]=S(),o=re().get("nom"),b=async()=>{await k("/auth/logout").catch(()=>{}),location.hash="#/",location.reload()};return s`
    <${D} title=${e.member.role==="extra"?"Profil":"Mon profil"} backTo=${F(e)?"/menu":void 0} sub=${`${Z[e.member.role]} \xB7 ${e.est.name}`} />
    ${e.member.role!=="hr"&&s`<${xs} />`}
    ${e.member.role!=="hr"&&s`<div class="card flush">
      ${te(e)&&s`<a class="row" href="#/mes-heures"><${m} n="calendar" /><div class="grow t">Mes heures</div><${m} n="chev" /></a>`}
      ${e.member.role!=="extra"&&s`<a class="row" href="#/conges"><${m} n="sun" /><div class="grow t">Mes congés</div><${m} n="chev" /></a>`}
      ${e.est.settings.points_enabled&&["employee","extra"].includes(e.member.role)&&s`<a class="row" href="#/classement"><${m} n="trophy" /><div class="grow t">Points et classement</div><${m} n="chev" /></a>`}
    </div>`}
    <div class="card" style=${o&&!e.user.name?"border:2px solid var(--brand)":""}><label class="lbl" style="margin-top:0">Prénom et nom</label>
      <div style="display:flex;gap:8px"><input class="input" value=${l} onInput=${$=>i($.target.value)} autocomplete="name" />
        <button class="btn dark" disabled=${c||!l.trim()||l===e.user.name} onClick=${async()=>{await p(()=>k("/profile",{name:l}),"Nom enregistr\xE9")&&X()}}>OK</button></div>
      <div class="s" style="margin-top:6px">${e.user.phone}</div></div>
    ${e.member.role!=="hr"&&s`<div class="card"><label class="lbl" style="margin-top:0">Code PIN de la tablette · ${e.member.has_pin?"d\xE9fini":"\xE0 d\xE9finir"}</label>
      <div style="display:flex;gap:8px"><input class="input" type="password" inputmode="numeric" maxlength="4" placeholder="4 chiffres" value=${r} onInput=${$=>d($.target.value.replace(/\D/g,""))} aria-label="Nouveau code PIN" />
        <button class="btn dark" disabled=${c||r.length!==4} onClick=${async()=>{await p(()=>k("/me/pin",{pin:r}),"Code PIN enregistr\xE9")&&(d(""),X())}}>OK</button></div></div>`}
    <div class="card"><label class="lbl" style="margin-top:0">Apparence</label>
      <div style="margin-bottom:-14px"><${K} value=${t} onChange=${n} options=${[{v:"auto",l:"Auto"},{v:"light",l:"Clair"},{v:"dark",l:"Sombre"}]} /></div></div>
    <div class="card flush">
      <button class="row" style=${ye} disabled=${c} onClick=${()=>p(()=>Ga(),"Notifications activ\xE9es")}><${m} n="bell" /><div class="grow t">Activer les notifications sur cet appareil</div></button>
      <a class="row" href="#/notifications"><${m} n="list" /><div class="grow t">Mes notifications${e.unread?` (${e.unread})`:""}</div><${m} n="chev" /></a>
      ${e.memberships.filter($=>$.est_id!==e.est.id).map($=>s`<button class="row" style=${ye}
        onClick=${async()=>{await p(()=>k("/switch",{est_id:$.est_id}))&&(await X(),B("/"))}}><${m} n="swap" /><div class="grow"><div class="t">Passer à ${$.name}</div><div class="s">${Z[$.role]}</div></div></button>`)}
      ${e.member.role!=="extra"&&s`<a class="row" href="#/creer"><${m} n="plus" /><div class="grow t">Créer un autre établissement</div></a>`}
      <button class="row" style=${`${ye};border-bottom:0;color:var(--red)`} onClick=${b}><${m} n="logout" /><div class="grow t">Se déconnecter</div></button>
    </div>`}function ks(){let{data:e,error:t,reload:a}=P("/notifications");return j(()=>{e?.some(n=>!n.read)&&k("/notifications/read").then(X).catch(()=>{})},[e]),e?s`<div class="app nonav" style="padding:0">
    <${D} close title="Notifications" />
    ${e.length?s`<div class="card flush">${e.map(n=>s`<a class="row" href=${(n.url||"/#/").replace(/^\//,"")} style=${n.read?"":"background:var(--brand-50)"}>
      <div class="grow"><div class="t">${n.title}</div><div class="s">${n.body}</div></div><span class="s">${$e(n.at)}</span></a>`)}</div>`:s`<div class="card empty">Aucune notification.</div>`}
  </div>`:t?s`<${q} error=${t} reload=${a} />`:s`<${I} />`}function ws(){let{data:e,error:t,reload:a}=P("/settings"),[n,l]=y(null),[i,r]=S();if(j(()=>{e&&l({...e,posts:e.settings.posts.join(", "),suppliers:e.settings.suppliers.join(", ")})},[e]),!n)return t?s`<${q} error=${t} reload=${a} />`:s`<${I} />`;let d=n.settings,c=(v,h)=>l({...n,settings:{...d,[v]:h}}),p=(v,h,x)=>s`<label class="switch"><span>${h}</span><span style="display:flex;gap:6px;align-items:center"><input class="input" type="number" min="0" style="width:84px" value=${d[v]} onInput=${E=>c(v,Number(E.target.value))} />${x}</span></label>`,o=(v,h,x)=>s`<label class="switch"><span>${h}${x&&s`<div class="s">${x}</div>`}</span><input type="checkbox" checked=${!!d[v]} onChange=${E=>c(v,E.target.checked)} /></label>`,b=v=>v.split(",").map(h=>h.trim()).filter(Boolean),$=async()=>{let v={...n,settings:{...d,posts:b(n.posts),suppliers:b(n.suppliers)}};await r(()=>U("/settings",{method:"PUT",body:v}),"R\xE9glages enregistr\xE9s")&&X()},u=()=>navigator.geolocation?.getCurrentPosition(v=>{l({...n,lat:v.coords.latitude,lng:v.coords.longitude}),T("Position relev\xE9e : pensez \xE0 enregistrer")},()=>T("Localisation refus\xE9e",!0),{enableHighAccuracy:!0}),g=(v,h)=>x=>c("services",d.services.map((E,_)=>_===v?{...E,[h]:x.target.value}:E));return s`<div class="app nonav" style="padding:0">
    <${D} backTo="/menu" title="Réglages" />
    <label class="lbl">Établissement</label>
    <input class="input" value=${n.name} onInput=${v=>l({...n,name:v.target.value})} aria-label="Nom" />
    <input class="input" style="margin-top:8px" value=${n.address} onInput=${v=>l({...n,address:v.target.value})} aria-label="Adresse" placeholder="Adresse" />
    <label class="lbl">Services</label>
    <div class="card flush">${d.services.map((v,h)=>s`<div class="switch"><b>${v.name}</b><span style="display:flex;gap:6px">
      <input class="input" type="time" style="width:110px" value=${v.start} aria-label=${`D\xE9but ${v.name}`} onInput=${g(h,"start")} />
      <input class="input" type="time" style="width:110px" value=${v.end} aria-label=${`Fin ${v.name}`} onInput=${g(h,"end")} /></span></div>`)}</div>
    <label class="lbl">Postes (séparés par des virgules)</label><input class="input" value=${n.posts} onInput=${v=>l({...n,posts:v.target.value})} />
    <label class="lbl">Fournisseurs</label><input class="input" value=${n.suppliers} onInput=${v=>l({...n,suppliers:v.target.value})} />
    <label class="lbl">Pointage</label>
    <div class="card flush">
      ${o("phone_punch","Pointage depuis le t\xE9l\xE9phone","Sinon uniquement sur la tablette")}
      <label class="switch"><span>Exiger d'être sur place<div class="s">Position GPS ou Wi-Fi de l'établissement · ${n.lat!=null?"position enregistr\xE9e":"aucune position enregistr\xE9e"}</div></span><input type="checkbox" checked=${n.geo_required} onChange=${v=>l({...n,geo_required:v.target.checked})} /></label>
      <div class="switch"><button class="btn small" onClick=${u}>Je suis dans l'établissement</button>
        <span style="display:flex;gap:6px;align-items:center"><input class="input" type="number" style="width:84px" value=${n.radius_m} onInput=${v=>l({...n,radius_m:v.target.value})} aria-label="Rayon en mètres" />m</span></div>
      <div class="switch"><span>Wi-Fi de l'établissement<div class="s">${n.wifi?n.on_wifi?"Enregistr\xE9 \xB7 vous y \xEAtes connect\xE9":"Enregistr\xE9":"Aucun Wi-Fi enregistr\xE9"}</div></span>
        <button class="btn small" disabled=${i} onClick=${async()=>{await r(()=>k("/settings/wifi",{}),"Wi-Fi enregistr\xE9")&&a()}}>${n.wifi&&n.on_wifi?"Mettre \xE0 jour":"J'y suis connect\xE9"}</button></div>
      ${n.wifi&&s`<div class="switch"><span class="s">Pour retirer le Wi-Fi enregistré</span><button class="btn small" disabled=${i} onClick=${async()=>{await r(()=>k("/settings/wifi",{clear:!0}),"Wi-Fi retir\xE9")&&a()}}>Retirer</button></div>`}
      ${p("break_auto_min","Pause d\xE9duite automatiquement","min")}
      ${p("break_auto_after_h","\u2026 au-del\xE0 de","h")}
      ${p("forget_reminder_min","Rappel d\u2019oubli de d\xE9pointage apr\xE8s la fin du service","min")}
      ${p("forget_alert_min","Alerte au manager apr\xE8s","min")}
    </div>
    <label class="lbl">Checklists et motivation</label>
    <div class="card flush">
      ${o("anti_rush","D\xE9lai minimum entre deux t\xE2ches","On ne peut pas tout cocher d'un coup. Chaque point peut avoir sa dur\xE9e dans le mod\xE8le.")}
      ${d.anti_rush&&p("task_min_sec","D\xE9lai par d\xE9faut","s")}
      ${o("points_enabled","Points et classement du mois","1 t\xE2che faite = 1 point, gagnant annonc\xE9 le 1er du mois")}
    </div>
    <label class="lbl">Heures suppl\xE9mentaires</label>
    <div class="card flush">
      ${p("contract_hours","Contrat par d\xE9faut","h / sem.")}
      ${p("overtime_warn_h","En orange \xE0 partir de","h / mois")}
      ${p("overtime_alert_h","En rouge \xE0 partir de","h / mois")}
    </div>
    <label class="lbl">Extras</label>
    <div class="card flush">
      ${o("auto_accept_first_yes","Le premier \xAB Oui \xBB est confirm\xE9 automatiquement","Sinon vous confirmez vous-m\xEAme")}
      ${o("block_incomplete","Bloquer les extras au dossier incomplet")}
      ${p("favorites_delay_min","Favoris seuls pendant","min")}
    </div>
    <${V}><button class="btn brand block big" disabled=${i} onClick=${$}>Enregistrer</button><//>
  </div>`}function ya(){let e=w.me,t=e.est,[a,n]=S(),[l,i]=y("month");j(()=>{re().get("ok")&&(T("Abonnement activ\xE9, merci !"),X())},[]);let r=e.member.role==="owner",d=["active","trialing","past_due"].includes(t.sub_status),c=async $=>{let u=await n(()=>k("/billing/checkout",{plan:$,period:l}));u&&(location.href=u.url)},p=async()=>{let $=await n(()=>k("/billing/portal"));$&&(location.href=$.url)},o=t.sub_status==="trial"?t.plan?`Essai gratuit jusqu'au ${ve(t.trial_ends)}`:"Essai gratuit termin\xE9":{active:"Abonnement actif",trialing:"Abonnement actif (essai)",past_due:"Paiement en retard",canceled:"Abonnement r\xE9sili\xE9"}[t.sub_status]||t.sub_status,b=($,u,g)=>s`<div class="card" style=${d&&t.plan===$?"border:2px solid var(--brand)":""}>
    <div style="display:flex;justify-content:space-between;align-items:baseline"><h3>${$==="pro"?"Pro":"Essentiel"}</h3>
      ${l==="year"?s`<b style="font-size:22px">${u*10} €<small class="s"> HT / an</small></b>`:s`<b style="font-size:22px">${u} €<small class="s"> HT / mois</small></b>`}</div>
    ${l==="year"&&s`<div class="s green">2 mois offerts, soit ${u} € HT / mois sur 10 mois</div>`}
    <ul class="s" style="padding-left:18px;margin:8px 0 14px">${g.map(v=>s`<li>${v}</li>`)}</ul>
    ${r&&e.stripe&&!d&&s`<button class="btn ${$==="pro"?"brand":"dark"} block" disabled=${a} onClick=${()=>c($)}>Choisir ${$==="pro"?"Pro":"Essentiel"}</button>`}
  </div>`;return s`
    <${D} backTo=${t.plan?"/menu":void 0} title="Abonnement" sub=${o} />
    ${!t.plan&&s`<div class="note" style="margin-bottom:12px">${r?"L'essai ou l'abonnement est termin\xE9 : choisissez une offre pour continuer. Vos donn\xE9es sont conserv\xE9es.":"L'abonnement de l'\xE9tablissement est termin\xE9. Pr\xE9venez le propri\xE9taire."}</div>`}
    ${!d&&s`<${K} value=${l} onChange=${i} options=${[{v:"month",l:"Mensuel"},{v:"year",l:"Annuel \xB7 2 mois offerts"}]} />`}
    ${b("essentiel",39,["T\xE2ches et checklists","Incidents en 3 touches","Passation de service","Infos du jour","Historique et notifications"])}
    ${b("pro",69,["Tout l'Essentiel","Pointage (tablette et t\xE9l\xE9phone)","Hygi\xE8ne HACCP et export PDF","Module Extras : dossiers, vivier, demandes de dispo"])}
    <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>Groupe</h3><b>Sur devis</b></div>
      <ul class="s" style="padding-left:18px;margin:8px 0 14px"><li>Tout le Pro</li><li>Plusieurs établissements, vue consolidée</li><li>Accompagnement</li></ul>
      ${e.contact&&s`<a class="btn block" href=${`mailto:${e.contact}?subject=${encodeURIComponent("Rushly Groupe")}`}>Nous contacter</a>`}</div>
    ${r&&!e.stripe&&s`<div class="s">Le paiement en ligne sera bientôt disponible.</div>`}
    ${r&&d&&s`<button class="btn block" disabled=${a} onClick=${p}><${m} n="card" />Gérer le paiement et les factures</button>`}
    ${!t.plan&&s`<button class="btn block" style="margin-top:12px" onClick=${()=>B("/moi")}>Mon profil</button>`}`}var ye,Re;ye="width:100%;background:none;border-left:0;border-right:0;border-top:0;text-align:left;cursor:pointer";Re="rush-theme";function ka(e,t=_t){for(let[a,n]of t){let l=nt(a,e);if(l)return[n,l,a]}return[null,null,null]}function Es({path:e}){let{actor:t}=w;if(j(()=>{if(!t)return;let l=setTimeout(()=>{se({actor:null}),B("/")},t.until-Date.now());return()=>clearTimeout(l)},[t]),!t||e==="/"||!w.me.member)return s`<${Wt} />`;let[a,n]=ka(e,_t.filter(([l])=>wa.includes(l)));return a?s`<div class="app">
    <div class="card dark" style="display:flex;align-items:center;gap:10px"><${m} n="user" /><b style="flex:1">${t.name}</b>
      <button class="btn small" onClick=${()=>{se({actor:null}),B("/")}}>Terminer</button></div>
    <${a} ...${n} /></div>`:s`<${Wt} />`}function Cs(){let{me:e,actor:t}=Oa(),a=Va();if(j(()=>{X().catch(()=>se({me:{user:null}}))},[t?.token]),j(()=>{se({onSignalDone:e?.tablet?()=>{se({actor:null}),B("/")}:null})},[e?.tablet]),!e)return s`<${I} />`;if(e.tablet)return s`<${Es} path=${a} /><${de} />`;if(!e.user){let b=nt("/rejoindre/:token",a);return s`<${Jt} invite=${b?.token} /><${de} />`}let n=nt("/rejoindre/:token",a);if(n)return s`<${Jt} invite=${n.token} /><${de} />`;if(!e.est||!e.member||a==="/creer")return s`<${xa} /><${de} />`;let l=e.member.role;if(!e.est.plan&&!["/moi","/abonnement"].includes(a.split("?")[0]))return s`<div class="app"><${ya} /></div><${de} />`;let i=(ct[l==="owner"?"manager":l]||ct.employee)(te(e)),[r,d]=a==="/"?[ut[l],{}]:ka(a);r||(r=ut[l],d={});let c=a.split("?")[0],p=i.some(b=>b.to===c),o=["owner","manager","employee"].includes(l);return s`
    <div class="app">
      <${r} ...${d} />
    </div>
    ${p&&o&&c!=="/signaler"&&s`<${$a} />`}
    ${p&&s`<${Qa} items=${i} path=${c} />`}
    <${de} />`}var ct,ut,_t,wa;ct={manager:e=>[{to:"/",icon:"home",label:"Accueil"},{to:"/taches",icon:"tasks",label:"T\xE2ches"},{to:"/incidents",icon:"alert",label:"Incidents"},{to:"/passation",icon:"swap",label:"Passation"},e?{to:"/extras",icon:"userplus",label:"Extras"}:{to:"/menu",icon:"gear",label:"Menu"}],employee:()=>[{to:"/",icon:"home",label:"Accueil"},{to:"/taches",icon:"tasks",label:"T\xE2ches"},{to:"/incidents",icon:"alert",label:"Incidents"},{to:"/passation",icon:"swap",label:"Passation"},{to:"/moi",icon:"user",label:"Moi"}],extra:()=>[{to:"/",icon:"bell",label:"Demandes"},{to:"/missions",icon:"calendar",label:"Missions"},{to:"/documents",icon:"file",label:"Documents"},{to:"/moi",icon:"user",label:"Profil"}],hr:()=>[{to:"/",icon:"userplus",label:"Extras"},{to:"/moi",icon:"user",label:"Profil"}]},ut={owner:Ke,manager:Ke,employee:Ke,extra:Qt,hr:Gt},_t=[["/taches",Ka],["/checklist/:id",Xa],["/tache/nouvelle",Ya],["/modeles",Za],["/modele/:id",es],["/signaler",ts],["/incidents",as],["/incidents/:id",ss],["/passation",ns],["/passation/rediger",is],["/infos",ls],["/historique",rs],["/hygiene",os],["/reception",ds],["/depointages",cs],["/heures",Ct],["/mes-heures",Mt],["/conges",Pt],["/classement",At],["/equipe",us],["/extras",Gt],["/extras/dispo",$s],["/extras/demande/:id",vs],["/extras/:id",ms],["/messages",bs],["/messages/:thread",gs],["/demandes",Qt],["/missions",hs],["/documents",fs],["/menu",_s],["/moi",ys],["/notifications",ks],["/reglages",ws],["/abonnement",ya],["/creer",xa]],wa=["/taches","/checklist/:id","/signaler","/incidents/:id"];La(s`<${Cs} />`,document.getElementById("app"));"serviceWorker"in navigator&&navigator.serviceWorker.register("/sw.js").catch(()=>{});export{z as Avatar,O as Choices,q as ErrorBox,V as Footer,D as Header,m as Icon,I as Loading,oe as Progress,K as Segmented,Y as Sheet,U as api,L as dur,re as getQuery,B as go,M as hhmm,s as html,F as isManager,te as isPro,R as isoDate,k as post,N as shortDate,w as store,T as toast,S as useAction,P as useApi,j as useEffect,y as useState};
