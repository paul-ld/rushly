var ne=(e,...t)=>{let s=t.length;return t.map((n,l)=>e==="v"?`<rect x="${l*24/s}" width="${24/s}" height="16" fill="${n}"/>`:`<rect y="${l*16/s}" width="24" height="${16/s}" fill="${n}"/>`).join("")},at=[{id:"CH",name:"Suisse",dial:"41",ex:"079 123 45 67",flag:'<rect width="24" height="16" fill="#d8232a"/><path d="M10.4 3h3.2v3.4H17v3.2h-3.4V13h-3.2V9.600H7V6.400h3.4z" fill="#fff"/>'},{id:"FR",name:"France",dial:"33",ex:"06 12 34 56 78",flag:ne("v","#0055a4","#fff","#ef4135")},{id:"BE",name:"Belgique",dial:"32",ex:"0470 12 34 56",flag:ne("v","#111","#fdda24","#ef3340")},{id:"LU",name:"Luxembourg",dial:"352",ex:"621 123 456",flag:ne("h","#ef3340","#fff","#00a3e0")},{id:"MC",name:"Monaco",dial:"377",ex:"06 12 34 56 78",flag:ne("h","#ce1126","#fff")},{id:"DE",name:"Allemagne",dial:"49",ex:"0151 23456789",flag:ne("h","#111","#d00","#ffce00")},{id:"AT",name:"Autriche",dial:"43",ex:"0664 1234567",flag:ne("h","#ed2939","#fff","#ed2939")},{id:"IT",name:"Italie",dial:"39",ex:"312 345 6789",keep0:!0,flag:ne("v","#009246","#fff","#ce2b37")},{id:"ES",name:"Espagne",dial:"34",ex:"612 34 56 78",flag:ne("h","#aa151b","#f1bf00","#f1bf00","#aa151b")},{id:"PT",name:"Portugal",dial:"351",ex:"912 345 678",flag:'<rect width="24" height="16" fill="#da291c"/><rect width="9.6" height="16" fill="#046a38"/><circle cx="9.6" cy="8" r="3" fill="#ffe900"/>'}],Ft=({c:e})=>a`<svg class="flag" viewBox="0 0 24 16" aria-hidden="true" dangerouslySetInnerHTML=${{__html:e.flag}}></svg>`,ra={"Europe/Zurich":"CH","Europe/Paris":"FR","Europe/Brussels":"BE","Europe/Luxembourg":"LU","Europe/Monaco":"MC","Europe/Berlin":"DE","Europe/Vienna":"AT","Europe/Rome":"IT","Europe/Madrid":"ES","Europe/Lisbon":"PT"};function Le(){let e=localStorage.getItem("rush-country")||ra[Intl.DateTimeFormat().resolvedOptions().timeZone]||"CH";return at.find(t=>t.id===e)||at[0]}function ze(e,t){let s=t.replace(/[^\d+]/g,"");return s.startsWith("+")?s:s.startsWith("00")?"+"+s.slice(2):"+"+e.dial+(e.keep0?s:s.replace(/^0/,""))}var it=e=>/^\+\d{10,15}$/.test(e);function lt({value:e,onChange:t,country:s,onCountry:n}){let[l,i]=x(!1);return a`<div class="phone">
    <button type="button" class="input country" aria-label=${`Pays : ${s.name}, +${s.dial}`} onClick=${()=>i(!0)}><${Ft} c=${s} />+${s.dial}<${m} n="chev" s=${14} /></button>
    <input class="input strong" type="tel" inputmode="tel" autocomplete="tel-national" aria-label="Numéro de téléphone" value=${e} placeholder=${s.ex} onInput=${d=>t(d.target.value)} />
    ${l&&a`<${Z} onClose=${()=>i(!1)}><h3>Votre pays</h3>
      <div class="countries">${at.map(d=>a`<button type="button" class="row" aria-pressed=${d.id===s.id} onClick=${()=>{localStorage.setItem("rush-country",d.id),n(d),i(!1)}}><${Ft} c=${d} /><span class="grow t">${d.name}</span><span class="s">+${d.dial}</span>${d.id===s.id&&a`<${m} n="check" s=${18} />`}</button>`)}</div>
      <div class="s" style="margin-top:10px">Autre pays : tapez le numéro complet, avec le +.</div><//>`}
  </div>`}function Vt(e){let t=Be();return j(()=>t.current?.focus(),[]),a`<input ref=${t} ...${e} />`}var Ot=()=>k.me?.login==="email"&&!K().get("tel"),He=e=>e.trim().toLowerCase(),rt=e=>/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(He(e));function ot({invite:e,name:t,onDone:s,footer:n,password:l}){let[i,d]=x(Ot),[c,r]=x(Le),[p,o]=x(""),[g,$]=x(""),[u,b]=x(""),[v,h]=S(),_=i?He(p):ze(c,p),E=i?rt(p):it(_),L=N=>N.includes("@")?{email:N}:{phone:N},y=async N=>{N?.preventDefault();let pe=await h(()=>w("/auth/send",L(_)));pe&&($(_),pe.devCode&&(b(pe.devCode),R(`Mode test : code ${pe.devCode}`)))},f=async N=>{N.preventDefault(),await h(async()=>s(await w("/auth/verify",{...L(g),code:u,invite:e,name:t||void 0})))},[D,U]=x(null);return D!==null?a`<form onSubmit=${async N=>{N.preventDefault(),await h(async()=>s(await w("/auth/password",{...L(_),password:D})))}}><label class="lbl">Adresse e-mail</label><input class="input strong" type="email" autocomplete="username" autocapitalize="off" spellcheck="false" aria-label="Adresse e-mail" value=${p} onInput=${N=>o(N.target.value)} />
      <label class="lbl">Mot de passe</label><input class="input strong" type="password" autocomplete="current-password" aria-label="Mot de passe" value=${D} onInput=${N=>U(N.target.value)} />
      <button class="btn brand block big" style="margin-top:20px" disabled=${v||!E||!D}>Se connecter</button>
      <button type="button" class="link linkbtn" onClick=${()=>U(null)}>Recevoir plutôt un code</button></form>`:g?a`<form onSubmit=${f}><label class="lbl">Code reçu ${g.includes("@")?"\xE0":"au"} ${g}</label>
      <${Vt} class="input strong code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Code à 6 chiffres" value=${u} onInput=${N=>b(N.target.value.replace(/\D/g,""))} />
      ${g.includes("@")&&a`<div class="s" style="margin-top:8px">Rien reçu ? Regardez aussi dans les courriers indésirables.</div>`}
      <button class="btn brand block big" style="margin-top:20px" disabled=${v||u.length!==6}>Valider</button>
      <div class="split" style="margin-top:12px"><button type="button" class="btn small" onClick=${()=>($(""),b(""))}>${g.includes("@")?"Changer d'adresse":"Changer de num\xE9ro"}</button>
        <button type="button" class="btn small" disabled=${v} onClick=${y}>Renvoyer le code</button></div></form>`:a`<form onSubmit=${y}><label class="lbl">${i?"Adresse e-mail":"Num\xE9ro de t\xE9l\xE9phone"}</label>
      ${i?a`<input class="input strong" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" aria-label="Adresse e-mail" placeholder="prenom@exemple.ch" value=${p} onInput=${N=>o(N.target.value)} />`:a`<${lt} value=${p} onChange=${o} country=${c} onCountry=${r} />`}
      <button class="btn brand block big" style="margin-top:20px" disabled=${v||!E||t===""}>${i?"Recevoir un code par e-mail":"Recevoir un code par SMS"}</button>
      ${k.me.login==="sms"&&a`<button type="button" class="link linkbtn" onClick=${()=>(d(!i),o(""))}>${i?"Utiliser mon num\xE9ro de t\xE9l\xE9phone":"Utiliser mon adresse e-mail"}</button>`}
      ${l&&i&&a`<button type="button" class="link linkbtn" onClick=${()=>U("")}>Se connecter avec un mot de passe</button>`}
      <div class="s" style="margin-top:14px">${i?"Votre adresse":"Votre num\xE9ro"} sert uniquement à vous connecter. Aucun mot de passe obligatoire.</div>${n}</form>`}function Ut(){return a`<div class="app nonav"><div style="margin:40px 0 28px"><div class="kicker" style="font-size:15px">Rushly</div><h1>Connexion</h1>
      <div class="sub">Le service, sans papier ni groupe WhatsApp.</div></div>
    <${ot} password onDone=${async e=>{e.needsSetup&&R("Vous n'avez pas encore d'\xE9quipe : terminons votre compte"),await B(),A(e.needsSetup?"/inscription":e.needsName?"/moi?nom=1":"/")}} footer=${a`<div class="card signup-link"><div class="grow"><div class="t">Pas encore de compte ?</div><div class="s">Gérant, manager, employé ou extra</div></div>
      <a class="btn" href="#/inscription">Créer un compte</a></div>`} /></div>`}var Wt={gerant:{role:"owner",icon:"home",label:"G\xE9rant",sub:"Je dirige l'\xE9tablissement",create:!0},manager:{role:"manager",icon:"list",label:"Manager",sub:"Je g\xE8re l'\xE9quipe et le service",create:!0},employe:{role:"employee",icon:"user",label:"Employ\xE9",sub:"Je travaille dans l'\xE9quipe"},extra:{role:"extra",icon:"calendar",label:"Extra",sub:"Je fais des missions ponctuelles"}},xe={essentiel:{label:"Essentiel",sub:"Tout le service",price:{CH:49,FR:39},points:["T\xE2ches et checklists","Incidents et suivi","Passation entre services","Infos du jour et historique","Pointage PIN et validation des heures","Export des heures du mois","Jusqu'\xE0 15 salari\xE9s"]},pro:{label:"Service",sub:"Service + extras + hygi\xE8ne",price:{CH:69,FR:59},points:["Tout Essentiel","Vivier d'extras et \xAB\xA0Qui est dispo\xA0?\xA0\xBB","Appli extra et documents","Alertes d'expiration","Relev\xE9s de temp\xE9ratures","R\xE9ception des marchandises","Salari\xE9s et extras illimit\xE9s"]}},Gt=()=>Le().id==="CH"?"CH":"FR";function Jt({value:e,onChange:t}){let{plan:s,period:n,country:l}=e,i=d=>c=>t({...e,[d]:c});return a`<${X} value=${l} onChange=${i("country")} options=${[{v:"CH",l:"Suisse \xB7 CHF"},{v:"FR",l:"France \xB7 \u20AC"}]} />
    <${X} value=${n} onChange=${i("period")} options=${[{v:"month",l:"Mensuel"},{v:"year",l:"Annuel \xB7 2 mois offerts"}]} />
    ${Object.entries(xe).map(([d,c])=>a`<button class="card plan ${s===d?"on":""}" aria-pressed=${s===d} onClick=${()=>i("plan")(d)}>
      ${d==="pro"&&a`<span class="plan-tag">Le plus complet</span>`}
      <div class="plan-h"><h3>${c.label}</h3><b>${c.price[l]*(n==="year"?10:1)} ${l==="CH"?"CHF":"\u20AC"}</b></div>
      <div class="plan-h s"><span>${c.sub}</span><span>${l==="CH"?"hors TVA":"HT"} / ${n==="year"?"an":"mois"}</span></div>
      <ul>${c.points.map(r=>a`<li>${r}</li>`)}</ul></button>`)}
    <div class="s" style="margin:4px 2px 14px">Prix par établissement. Plusieurs sites ? −20 % à partir du 2e établissement.</div>`}var dt="rush-signup",q={plan:"pro",period:"month",country:"",name:"",estName:"",address:"",invite:""};try{q={...q,...JSON.parse(sessionStorage.getItem(dt))}}catch{}var _e=e=>{q={...q,...e},sessionStorage.setItem(dt,JSON.stringify(q))},ct=()=>{sessionStorage.removeItem(dt),q={plan:"pro",period:"month",country:"",name:"",estName:"",address:"",invite:""}},oa=e=>/rejoindre\/([\w-]+)/.exec(e)?.[1]||(/^[\w-]{12,}$/.test(e.trim())?e.trim():"");function ie({step:e,of:t,title:s,sub:n,back:l,children:i}){return a`<div class="app nonav">
    <div class="signup-top">${l?a`<button class="iconbtn" aria-label="Retour" onClick=${()=>A(l)}><${m} n="back" /></button>`:a`<b class="kicker" style="font-size:15px">Rushly</b>`}
      ${e&&a`<div class="steps" role="img" aria-label=${`\xC9tape ${e} sur ${t}`}>${Array.from({length:t},(d,c)=>a`<i class=${c<e?"on":""}></i>`)}</div>`}</div>
    <h1>${s}</h1>${n&&a`<div class="sub">${n}</div>`}<div style="margin-top:20px">${i}</div></div>`}var nt=({icon:e,t,s,onClick:n})=>a`<button class="card choice" onClick=${n}><div class="tile brand"><${m} n=${e} /></div><div class="grow"><div class="t">${t}</div><div class="s">${s}</div></div><${m} n="chev" /></button>`,ye=({label:e,value:t,onInput:s,...n})=>a`<label class="lbl">${e}</label><input class="input" aria-label=${e} value=${t} onInput=${l=>s(l.target.value)} ...${n} />`;function Qt({path:e}){let[,,t,s]=e.split("?")[0].split("/"),n=Wt[t],l=`/inscription/${t}`,i=!!k.me.user;if(!n)return a`<${da} logged=${i} />`;if(n.create&&s==="tarif")return a`<${pa} base=${l} />`;if(n.create&&(s==="etablissement"||s==="telephone"&&i))return a`<${$a} base=${l} logged=${i} r=${n} />`;if(n.create&&s==="telephone"&&q.estName&&q.name)return a`<${ie} step=${5} of=${5} back=${`${l}/etablissement`} title=${Ot()?"Votre adresse e-mail":"Votre num\xE9ro"} sub=${`Derni\xE8re \xE9tape : \xAB ${q.estName} \xBB est cr\xE9\xE9 juste apr\xE8s le code.`}>
      <${ot} name=${q.name} onDone=${async d=>{d.needsSetup?await Kt():(ct(),R("Vous aviez d\xE9j\xE0 un compte : vous \xEAtes connect\xE9(e)"),await B(),A("/"))}} /><//>`;if(n.create&&s!=="equipe"){let d=xe[K().get("offre")]&&K().get("offre"),c=K().get("pays");return a`<${ie} step=${2} of=${i?4:5} back="/inscription" title="Votre équipe est-elle déjà sur Rushly ?">
      <${nt} icon="plus" t="Non, je crée mon établissement" s="Choisissez votre offre, puis invitez l'équipe" onClick=${()=>(d&&_e({plan:d}),["CH","FR"].includes(c)&&_e({country:c}),A(`${l}/${k.me.user?.free?"etablissement":"tarif"}`))} />
      <${nt} icon="users" t="Oui, je rejoins une équipe" s="Avec le lien envoyé par l'équipe" onClick=${()=>A(`${l}/equipe`)} /><//>`}return a`<${ca} r=${n} back=${n.create?l:"/inscription"} />`}var Kt=async()=>{await w("/setup",{name:q.name,estName:q.estName,address:q.address,plan:q.plan,period:q.period,country:q.country||Gt()}),ct(),await B(),A("/")};function da({logged:e}){return a`<${ie} title="Créer un compte" sub="Quel est votre rôle dans l'établissement ?">
    ${Object.entries(Wt).map(([t,s])=>a`<${nt} icon=${s.icon} t=${s.label} s=${s.sub} onClick=${()=>A(`/inscription/${t}`)} />`)}
    ${e?a`<button class="btn block" style="margin-top:18px" onClick=${async()=>(await w("/auth/logout").catch(()=>{}),location.hash="#/",location.reload())}>Changer de compte</button>`:a`<div class="s" style="text-align:center;margin-top:18px">Déjà un compte ? <a class="link" href="#/connexion">Se connecter</a></div>`}<//>`}function ca({r:e,back:t}){let[s,n]=x(""),l=oa(s);return a`<${ie} step=${2} of=${3} back=${t} title="Rejoindre votre équipe" sub="Collez le lien d'invitation reçu de votre responsable.">
    <${ye} label="Lien de l'équipe" value=${s} onInput=${n} placeholder="https://app.rushly.ch/#/rejoindre/…" autocomplete="off" autocapitalize="off" spellcheck="false" />
    ${s.trim()&&!l&&a`<div class="s red" style="margin-top:8px">Ce n'est pas un lien d'équipe Rushly.</div>`}
    ${l&&a`<${ua} token=${l} key=${l} chosen=${e.role} />`}
    <div class="card" style="margin-top:20px"><div class="t">Vous n'avez pas de lien ?</div>
      <div class="s" style="margin-top:4px">Demandez-le à votre gérant ou à votre manager. Dans Rushly : Menu, Équipe, puis le bouton d'invitation.</div></div><//>`}function ua({token:e,chosen:t}){let{data:s,error:n}=M(`/invite/${e}`);return n?a`<div class="s red" style="margin-top:8px">${n.message}. Demandez un nouveau lien.</div>`:s?a`<div class="card" style="margin-top:14px;border:2px solid var(--brand)"><div class="kicker">Équipe trouvée</div><h3 style="margin:4px 0">${s.est_name}</h3>
      <div class="s">${Y[s.role]}${s.post?` \xB7 ${s.post}`:""}${s.by?` \xB7 invit\xE9 par ${s.by}`:""}</div>
      ${s.role!==t&&a`<div class="s" style="margin-top:6px">Ce lien donne le rôle « ${Y[s.role]} ». Si ce n'est pas le vôtre, demandez un autre lien.</div>`}</div>
    <button class="btn brand block big" onClick=${()=>A(`/rejoindre/${e}`)}>Continuer</button>`:a`<${T} />`}function pa({base:e}){let[t,s]=x({plan:q.plan,period:q.period,country:q.country||Gt()});return a`<${ie} step=${3} of=${k.me.user?4:5} back=${e} title="Votre offre" sub="Vous réglez à la fin, une fois votre établissement créé.">
    <${Jt} value=${t} onChange=${s} />
    <button class="btn brand block big" style="margin-top:8px" onClick=${()=>(_e(t),A(`${e}/etablissement`))}>Continuer avec ${xe[t.plan].label}</button><//>`}function $a({base:e,logged:t,r:s}){let[n,l]=x({name:q.name||k.me.user?.name||"",estName:q.estName,address:q.address}),[i,d]=S(),c=r=>p=>l({...n,[r]:p});return a`<${ie} step=${4} of=${t?4:5} back=${k.me.user?.free?e:`${e}/tarif`} title="Votre établissement" sub=${s.role==="manager"?"Vous en aurez la gestion compl\xE8te, et vous pourrez inviter le g\xE9rant ensuite.":"Vous inviterez votre \xE9quipe juste apr\xE8s."}>
    <form onSubmit=${async r=>{r.preventDefault(),_e({...n,name:n.name.trim(),estName:n.estName.trim()}),t?await d(Kt):A(`${e}/telephone`)}}>
      <${ye} label="Votre prénom et nom" value=${n.name} onInput=${c("name")} autocomplete="name" />
      <${ye} label="Nom de l'établissement" value=${n.estName} onInput=${c("estName")} placeholder="Le Comptoir" autocomplete="organization" />
      <${ye} label="Adresse (facultatif)" value=${n.address} onInput=${c("address")} placeholder="Rue, ville" autocomplete="street-address" />
      <button class="btn brand block big" style="margin-top:20px" disabled=${i||!n.name.trim()||!n.estName.trim()}>${t?"Cr\xE9er mon \xE9tablissement":"Continuer"}</button></form><//>`}function Yt({token:e}){let{data:t,error:s}=M(`/invite/${e}`),n=k.me.user,[l,i]=x(n?.name||q.name),[d,c]=S();if(s)return a`<${ie} back="/inscription" title="Lien introuvable" sub="Ce lien d'équipe n'existe pas ou n'est plus valable. Demandez-en un nouveau à votre responsable." />`;if(!t)return a`<${T} />`;let r=async()=>(ct(),await B(),A("/"));return a`<${ie} step=${3} of=${3} title=${`Rejoindre ${t.est_name}`} sub=${`${t.by?`${t.by} vous invite`:"Vous \xEAtes invit\xE9(e)"} comme ${Y[t.role].toLowerCase()}${t.post?` \xB7 ${t.post}`:""}`}>
    <${ye} label="Votre prénom et nom" value=${l} onInput=${p=>(i(p),_e({name:p}))} autocomplete="name" />
    ${n?a`<button class="btn brand block big" style="margin-top:20px" disabled=${d||!l.trim()} onClick=${()=>c(async()=>(await w("/join",{invite:e,name:l.trim()}),await r()))}>Rejoindre l'équipe</button>`:a`<${ot} invite=${e} name=${l.trim()} onDone=${r} />`}<//>`}function ut({staff:e}){let t=k.me,s=`rush-start-${t.member.id}`,[n,l]=x(()=>!!localStorage.getItem(s)),[i,d]=x(null),[,c]=x(0),[r,p]=S(),o="PushManager"in window&&"Notification"in window,g=/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone,$=[F(t)&&e!=null&&{t:"Inviter votre \xE9quipe",s:"Un lien ou un QR code par r\xF4le",ok:e>(t.member.role==="manager"?1:0),on:()=>A("/equipe?inviter=1")},{t:"Choisir votre code PIN",s:"Pour pointer sur la tablette",ok:t.member.has_pin,on:()=>d("")},o?{t:"Activer les notifications",s:t.member.role==="extra"?"Pour ne rater aucune demande de mission":"Incidents urgents, cong\xE9s, passation",ok:Notification.permission==="granted",on:async()=>(await p(pt,"Notifications activ\xE9es"),c(Math.random()))}:g&&{t:"Ajouter Rushly \xE0 l'\xE9cran d'accueil",s:"Dans Safari : Partager, puis \xAB Sur l'\xE9cran d'accueil \xBB. N\xE9cessaire pour les notifications.",ok:!1}].filter(Boolean);return n||t.tablet||$.every(u=>u.ok)?null:a`<div class="card"><div style="display:flex;align-items:center"><h3 class="grow">Pour bien démarrer</h3>
      <button class="link" style="background:none;border:0;cursor:pointer" onClick=${()=>(localStorage.setItem(s,"1"),l(!0))}>Masquer</button></div>
    ${$.map(u=>a`<button class="row start" disabled=${u.ok||r||!u.on} onClick=${u.on}><span class="check ${u.ok?"on":""}">${u.ok&&a`<${m} n="check" s=${18} w=${3} />`}</span>
      <div class="grow"><div class="t">${u.t}</div><div class="s">${u.s}</div></div>${!u.ok&&u.on&&a`<${m} n="chev" />`}</button>`)}
    ${i!==null&&a`<${Z} onClose=${()=>d(null)}><h3>Votre code PIN</h3><div class="s">4 chiffres, pour pointer sur la tablette de l'établissement.</div>
      <${Vt} class="input strong code" style="margin-top:14px" type="password" inputmode="numeric" maxlength="4" aria-label="Nouveau code PIN" value=${i} onInput=${u=>d(u.target.value.replace(/\D/g,""))} />
      <button class="btn brand block big" style="margin-top:14px" disabled=${r||i.length!==4} onClick=${async()=>await p(()=>w("/me/pin",{pin:i}),"Code PIN enregistr\xE9")&&(d(null),B())}>Enregistrer</button><//>`}</div>`}function Xt({header:e}){let t=k.me,s=t.est,n=t.member.role==="owner",l=["active","trialing","past_due","free"].includes(s.sub_status),[i,d]=x({plan:s.wanted_plan==="essentiel"?"essentiel":"pro",period:s.wanted_period==="year"?"year":"month",country:s.country==="FR"?"FR":"CH"}),[c,r]=x(()=>!!K().get("ok")&&!l),[p,o]=S();j(()=>{if(!c)return;let v=0,h=setInterval(async()=>{await B().catch(()=>{}),k.me.est.sub_status==="active"?(clearInterval(h),R("Abonnement activ\xE9, merci !"),A("/")):++v>=20&&(clearInterval(h),r(!1))},3e3);return()=>clearInterval(h)},[c]);let g={active:"Abonnement actif",trialing:"Abonnement actif",past_due:"Paiement en retard",canceled:"Abonnement r\xE9sili\xE9",free:"Compte offert, sans abonnement",unpaid:"Pas encore d'abonnement"}[s.sub_status]||(s.plan?"Acc\xE8s ouvert":"Pas d'abonnement actif"),$=async(v,h)=>{let _=await o(()=>w(v,h));_?.url&&(location.href=_.url)},u=t.contact&&a`<a class="btn block" style="margin-top:12px" href=${`mailto:${t.contact}?subject=Abonnement%20Rushly`}>Nous écrire</a>`,b=xe[s.plan==="essentiel"?"essentiel":"pro"];return a`${e(g)}
    ${c?a`<div class="card"><h3>Merci !</h3><div class="s" style="margin-top:6px">Nous vérifions votre paiement et ouvrons votre établissement, cela prend quelques secondes…</div></div>`:l?a`<div class="card"><h3>Offre ${b.label}</h3><ul class="s" style="padding-left:18px;margin:8px 0 0">${b.points.map(v=>a`<li>${v}</li>`)}</ul></div>
        ${n&&s.sub_status!=="free"&&a`<button class="btn block" disabled=${p} onClick=${()=>$("/billing/portal")}><${m} n="card" />Gérer le paiement et les factures</button>
          <div class="s" style="margin-top:12px">Pour changer d'offre, écrivez-nous : vous ne paierez pas deux abonnements.</div>${u}`}`:n?a`<div class="note" style="margin-bottom:12px">${s.sub_status==="unpaid"?`\xAB ${s.name} \xBB est cr\xE9\xE9. R\xE9glez votre offre pour ouvrir l'application \xE0 toute l'\xE9quipe.`:"Choisissez une offre pour continuer. Vos donn\xE9es sont conserv\xE9es."}</div>
        <${Jt} value=${i} onChange=${d} />
        ${t.billing?a`<button class="btn brand block big" disabled=${p} onClick=${()=>$("/billing/checkout",i)}>Payer l'offre ${xe[i.plan].label}</button>`:a`<div class="card"><div class="t">Le paiement en ligne sera bientôt disponible</div><div class="s" style="margin-top:4px">Votre établissement est enregistré : il s'ouvrira dès le premier paiement.</div></div>${u}`}`:a`<div class="note">L'établissement n'a pas d'abonnement actif. Prévenez le gérant.</div>`}`}function Zt(){let[e,t]=x(""),[s,n]=S();return a`<form class="card" onSubmit=${async l=>{l.preventDefault(),await n(()=>w("/me/password",{password:e}),"Mot de passe enregistr\xE9")&&(t(""),B())}}><label class="lbl" style="margin-top:0">Mot de passe · ${k.me.user.has_password?"d\xE9fini":"facultatif"}</label>
    <div style="display:flex;gap:8px"><input class="input" type="password" autocomplete="new-password" placeholder="8 caractères au moins" aria-label="Nouveau mot de passe" value=${e} onInput=${l=>t(l.target.value)} />
      <button class="btn dark" disabled=${s||e.length<8}>OK</button></div></form>`}var Fe=864e5,vt=e=>String(e).padStart(2,"0"),ke=e=>e.slice(0,7),es=(e,t)=>{let[s,n]=e.split("-").map(Number),l=new Date(s,n-1+t,1);return`${l.getFullYear()}-${vt(l.getMonth()+1)}`},va=e=>{let[t,s]=e.split("-").map(Number);return new Date(t,s-1,15).toLocaleDateString("fr-FR",{month:"long",year:"numeric"})},we=e=>new Date(e+"T12:00"),se=e=>we(e).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"}),ma=(e=Date.now())=>{let t=new Date(e);return t.setDate(t.getDate()-(t.getDay()+6)%7),z(t.getTime())},de=(e,t)=>`${String(e).replace(".",",")} ${t}${e>=2?"s":""}`,Ve=e=>e<60?`${e} s`:e%60?`${Math.floor(e/60)} min ${e%60} s`:`${e/60} min`,ba={green:"OK",amber:"Beaucoup d'heures sup",red:"\xC0 faire r\xE9cup\xE9rer"};function as(){let e=Date.now(),t=z(e),s=ma(e),n=new Date(e),l=`${ke(t)}-01`,i=new Date(n.getFullYear(),n.getMonth()-1,1),d=new Date(n.getFullYear(),n.getMonth(),0);return[{l:"Aujourd'hui",from:t,to:t},{l:"Cette semaine",from:s,to:t},{l:"Semaine derni\xE8re",from:z(we(s).getTime()-7*Fe),to:z(we(s).getTime()-Fe)},{l:"Ce mois",from:l,to:t},{l:"Mois dernier",from:z(i.getTime()),to:z(d.getTime())}]}function mt({from:e,to:t,onChange:s,marks:n={},markLabel:l,onMonth:i,single:d,min:c,max:r,presetList:p}){let[o,g]=x(ke(t||e||z())),[$,u]=x(!1);j(()=>i?.(o),[o]),j(()=>{let D=ke(t||e||z());!$&&D!==o&&g(D)},[e,t]);let[b,v]=o.split("-").map(Number),h=new Date(b,v-1,1),_=new Date(b,v,0).getDate(),E=(h.getDay()+6)%7,L=z(),y=D=>{if(d)return s(D,D);if(!$||!e)return u(!0),s(D,D);u(!1),D<e?s(D,e):s(e,D)},f=[];for(let D=0;D<E;D++)f.push(a`<span></span>`);for(let D=1;D<=_;D++){let U=`${o}-${vt(D)}`,N=e&&t&&U>=e&&U<=t,pe=U===e||U===t,la=c&&U<c||r&&U>r,ae=n[U];f.push(a`<button type="button" class=${`cal-d${N?" in":""}${pe?" edge":""}${U===L?" today":""}`} disabled=${la}
      aria-pressed=${!!N} aria-label=${se(U)+(ae?` \xB7 ${l?l(ae):"activit\xE9"}`:"")} title=${ae&&l?l(ae):void 0} onClick=${()=>y(U)}>
      ${D}${ae?a`<i class=${typeof ae=="object"&&ae.cls?ae.cls:""}></i>`:""}</button>`)}return a`<div class="cal card">
    <div class="cal-h">
      <button type="button" class="iconbtn" aria-label="Mois précédent" onClick=${()=>g(es(o,-1))}><${m} n="back" /></button>
      <b>${va(o)}</b>
      <button type="button" class="iconbtn" style="transform:scaleX(-1)" aria-label="Mois suivant" onClick=${()=>g(es(o,1))}><${m} n="back" /></button>
    </div>
    <div class="cal-g cal-w">${["L","M","M","J","V","S","D"].map(D=>a`<span>${D}</span>`)}</div>
    <div class="cal-g">${f}</div>
    ${!d&&a`<div class="s" style="text-align:center;margin-top:8px">${$?"Touchez le dernier jour de la p\xE9riode":e&&t?e===t?se(e):`Du ${se(e)} au ${se(t)}`:"Touchez un jour, puis le dernier jour"}</div>`}
    ${p&&a`<div class="chips scroll" style="margin-top:10px">${p.map(D=>a`<button type="button" class=${`chip${D.from===e&&D.to===t?" on":""}`} onClick=${()=>{u(!1),s(D.from,D.to)}}>${D.l}</button>`)}</div>`}
  </div>`}function Ce({row:e,short:t}){return e?e.balance_ms<15*6e4?t?null:a`<span class="badge green">Pas d'heures sup</span>`:a`<span class=${`badge ${e.level}`} title=${ba[e.level]}>+${e.label} sup</span>`:null}function ga({data:e}){if(!e)return null;let t=e.rows.filter(s=>s.balance_ms>=15*6e4);return a`<div class="card flush">
    <div style="padding:16px 16px 6px"><h3>Heures supplémentaires</h3>
      <div class="s">Au-delà du contrat, semaine par semaine, moins les récupérations acceptées.</div>
      <div class="chips" style="margin-top:8px;gap:6px"><span class="badge green">Moins de ${e.warn_h} h</span><span class="badge amber">${e.warn_h} h et +</span><span class="badge red">${e.alert_h} h et + : à faire récupérer</span></div></div>
    ${t.length?t.map(s=>a`<div class=${`row ot-${s.level}`}>
        <${O} name=${s.name} small /><div class="grow"><div class="t">${s.name}</div>
        <div class="s">${V(s.worked_ms)} travaillées · contrat ${String(s.contract_h).replace(".",",")} h/sem.${s.recup_ms?` \xB7 ${V(s.recup_ms)} r\xE9cup\xE9r\xE9es`:""}</div></div>
        <${Ce} row=${s} /></div>`):a`<div class="empty" style="padding:12px">Personne n'a d'heures sup sur la période.</div>`}
  </div>`}function ns(){let e=as(),[t,s]=x({from:e[1].from,to:e[1].to}),[n,l]=x(ke(t.to)),i=`from=${t.from}&to=${t.to}`,{data:d,error:c,reload:r}=M(`/punches?${i}`),{data:p}=M(`/overtime?${i}`),{data:o}=M(`/punches/days?scope=team&month=${n}`),g={};for(let u of d||[])(g[u.name]||=[]).push(u);let $=Object.fromEntries((p?.rows||[]).map(u=>[u.name,u]));return a`
    <${I} title="Heures validées" kicker="Pointage" backTo="/menu" />
    <${mt} from=${t.from} to=${t.to} onChange=${(u,b)=>s({from:u,to:b})} onMonth=${l}
      marks=${o?.days||{}} markLabel=${u=>`${V(u)} valid\xE9es`} presetList=${e} />
    <div class="split" style="margin:14px 0">
      <a class="btn small" href=${`/api/punches/export.csv?${i}`}><${m} n="download" s=${18} />CSV</a>
      <a class="btn small" href=${`/print/hours?${i}`} target="_blank" rel="noopener"><${m} n="file" s=${18} />PDF</a></div>
    <${ga} data=${p} />
    ${d?d.length?Object.entries(g).map(([u,b])=>a`<div class=${`card flush ot-card ot-${$[u]?.level||"none"}`}>
          <div class="row"><${O} name=${u} small /><div class="grow"><div class="t">${u}</div><div class="s">${b[0].post||""}</div></div>
            <div style="text-align:right"><b>${V(b.reduce((v,h)=>v+h.duration,0))}</b><div><${Ce} row=${$[u]} short /></div></div></div>
          <details open=${b.length<=5}><summary class="row s" style="cursor:pointer;min-height:40px">${de(b.length,"jour")} · voir le détail</summary>
          ${b.map(v=>a`<div class="row"><div class="grow"><div class="s">${W(v.in_at)} · ${C(v.in_at)} → ${C(v.out_at)} · pause ${v.break_min} min</div>
            ${v.corrections.map(h=>a`<div class="s brand">Corrigé : ${h.reason} (${h.by})</div>`)}</div><span>${V(v.duration)}</span></div>`)}
          </details>
        </div>`):a`<div class="card empty">Aucune heure validée sur la période.</div>`:c?a`<${H} error=${c} reload=${r} />`:a`<${T} />`}`}var ts={validated:["green","Valid\xE9e"],pending:["amber","\xC0 valider"],open:["blue","En cours"]};function is(){let e=as(),[t,s]=x({from:e[1].from,to:e[1].to}),[n,l]=x(ke(t.to)),{data:i,error:d,reload:c}=M(`/punches/mine?from=${t.from}&to=${t.to}`),{data:r}=M(`/punches/days?month=${n}`),p=i?.overtime_month;return a`
    <${I} title="Mes heures" backTo="/moi" sub="Touchez un jour ou une période sur le calendrier" />
    ${p&&p.balance_ms>=15*6e4&&a`<div class=${`card ${p.level==="red"?"redbg":p.level==="amber"?"amberbg":"greenbg"}`} style="display:flex;gap:12px;align-items:center">
      <div class="grow"><div class="kicker">Ce mois-ci</div><div class="t">+${p.label} d'heures sup</div>
        <div class="s">Contrat ${String(p.contract_h).replace(".",",")} h/semaine${p.recup_ms?` \xB7 ${V(p.recup_ms)} d\xE9j\xE0 r\xE9cup\xE9r\xE9es`:""}</div></div>
      <a class="btn small" href="#/conges?type=recup">Demander une récup</a></div>`}
    <${mt} from=${t.from} to=${t.to} onChange=${(o,g)=>s({from:o,to:g})} onMonth=${l}
      marks=${r?.days||{}} markLabel=${o=>`${V(o)} travaill\xE9es`} presetList=${e} />
    ${i?a`<div class="card flush">
        <div class="row"><div class="grow t">${t.from===t.to?se(t.from):`Du ${se(t.from)} au ${se(t.to)}`}</div><b>${V(i.total)}</b></div>
        ${i.rows.length?i.rows.map(o=>a`<div class="row"><div class="grow"><div class="t" style="font-weight:600">${W(o.in_at)}</div>
            <div class="s">${C(o.in_at)} → ${o.out_at?C(o.out_at):"\u2026"}${o.break_min?` \xB7 pause ${o.break_min} min`:""}</div></div>
            <span class=${`badge ${ts[o.status]?.[0]||""}`}>${ts[o.status]?.[1]||o.status}</span><b style="margin-left:8px">${o.out_at?V(o.duration):""}</b></div>`):a`<div class="empty">Aucune heure sur cette période.</div>`}
      </div>`:d?a`<${H} error=${d} reload=${c} />`:a`<${T} />`}`}var ha={pending:["amber","En attente"],approved:["green","Accept\xE9e"],refused:["red","Refus\xE9e"],cancelled:["","Annul\xE9e"]},fa=(e,t,s)=>{let n=0;for(let l=we(e).getTime();l<=we(t).getTime();l+=Fe)new Date(l).getDay()!==0&&n++;return Math.max(0,n-(s?.5:0))},ya=e=>e.start_date===e.end_date?`${se(e.start_date)}${e.half?e.half==="am"?" matin":" apr\xE8s-midi":""}`:`Du ${se(e.start_date)} au ${se(e.end_date)}`;function xa({types:e,onDone:t}){let s=K().get("type"),[n,l]=x({type:e[s]?s:"conges",start:"",end:"",half:"",note:""}),[i,d]=S(),c=o=>g=>l({...n,[o]:g}),r=n.start?fa(n.start,n.end||n.start,n.half):0,p=async()=>{if(!n.start)return R("Choisissez les dates sur le calendrier",!0);await d(()=>w("/leaves",n),"Demande envoy\xE9e \xE0 votre manager")&&t()};return a`<div>
    <label class="lbl" style="margin-top:0">Type</label>
    <${J} options=${Object.entries(e).map(([o,g])=>({v:o,l:g}))} value=${n.type} onChange=${c("type")} />
    <label class="lbl">Dates</label>
    <${mt} from=${n.start} to=${n.end} min=${z(Date.now()-30*Fe)} onChange=${(o,g)=>l({...n,start:o,end:g,half:o===g?n.half:""})} />
    ${n.start&&n.start===n.end&&a`<${X} value=${n.half} onChange=${c("half")} options=${[{v:"",l:"Journ\xE9e"},{v:"am",l:"Matin"},{v:"pm",l:"Apr\xE8s-midi"}]} />`}
    <label class="lbl">Message (facultatif)</label>
    <input class="input" maxlength="300" placeholder="Ex. : mariage, récup des heures de décembre…" value=${n.note} onInput=${o=>c("note")(o.target.value)} />
    <button class="btn brand block big" style="margin-top:16px" disabled=${i||!n.start} onClick=${p}>
      ${n.start?`Envoyer la demande \xB7 ${de(r,"jour")}`:"Choisissez les dates"}</button>
    <div class="s" style="text-align:center;margin-top:6px">Jours ouvrables, du lundi au samedi</div>
  </div>`}function _a({l:e,team:t,others:s,reload:n}){let[l,i]=S(),[d,c]=ha[e.status]||["",e.status],r=k.me.member,p=async $=>{let u="";!$&&(u=prompt("Motif du refus (facultatif) :",""),u===null)||await i(()=>w(`/leaves/${e.id}/decide`,{approve:$,note:u}),$?"Demande accept\xE9e":"Demande refus\xE9e")&&n()},o=async()=>confirm("Annuler cette demande ?")&&await i(()=>w(`/leaves/${e.id}/cancel`),"Demande annul\xE9e")&&n(),g=["pending","approved"].includes(e.status)&&(e.member_id===r.id?e.status==="pending"||e.start_date>z():t);return a`<div class="card">
    <div style="display:flex;gap:10px;align-items:flex-start">
      ${t&&a`<${O} name=${e.name} small />`}
      <div class="grow">
        ${t&&a`<div class="t">${e.name}</div>`}
        <div class=${t?"s":"t"}>${e.type_label} · ${de(e.days,"jour")}</div>
        <div class="s">${ya(e)}</div>
        ${e.note&&a`<div class="s" style="margin-top:4px">« ${e.note} »</div>`}
        ${s>0&&e.status==="pending"&&a`<div class="s brand" style="margin-top:4px">⚠ ${de(s,"autre personne")} absente${s>1?"s":""} sur ces dates</div>`}
        ${e.status!=="pending"&&e.decided_name&&a`<div class="s" style="margin-top:4px">${c} par ${e.decided_name}${e.decision_note?` : ${e.decision_note}`:""}</div>`}
      </div>
      <span class=${`badge ${d}`}>${c}</span>
    </div>
    ${t&&e.status==="pending"&&(e.member_id!==r.id||r.role==="owner")&&a`<div class="split" style="margin-top:12px">
      <button class="btn redo" disabled=${l} onClick=${()=>p(!1)}>Refuser</button>
      <button class="btn green" disabled=${l} onClick=${()=>p(!0)}><${m} n="check" />Accepter</button></div>`}
    ${g&&!(t&&e.status==="pending")&&a`<div style="text-align:right;margin-top:8px"><button class="link red" disabled=${l} onClick=${o}>Annuler la demande</button></div>`}
  </div>`}function ls(){let e=F(k.me),[t,s]=x(e?"team":"mine"),[n,l]=x(!!K().get("type")),{data:i,error:d,reload:c}=M(`/leaves?scope=${t}`);if(!i)return d?a`<${H} error=${d} reload=${c} />`:a`<${T} />`;let r=i.items,p=v=>r.filter(h=>h.id!==v.id&&h.member_id!==v.member_id&&["approved","pending"].includes(h.status)&&h.start_date<=v.end_date&&h.end_date>=v.start_date).length,o=z(),g=r.filter(v=>v.status==="pending"),$=r.filter(v=>v.status==="approved"&&v.end_date>=o),u=r.filter(v=>!g.includes(v)&&!$.includes(v)),b=(v,h,_)=>a`<label class="lbl">${v}${h.length?` \xB7 ${h.length}`:""}</label>
    ${h.length?h.map(E=>a`<${_a} key=${E.id} l=${E} team=${i.team} others=${i.team?p(E):0} reload=${c} />`):a`<div class="card empty">${_}</div>`}`;return a`
    <${I} title="Congés" backTo=${e?"/menu":"/moi"} sub=${i.team?"Demandes de l'\xE9quipe":`${de(i.taken_year,"jour")} de cong\xE9s pay\xE9s d\xE9j\xE0 pris cette ann\xE9e`}
      right=${a`<button class="iconbtn dark" aria-label="Nouvelle demande" onClick=${()=>l(!0)}><${m} n="plus" /></button>`} />
    ${e&&a`<${X} value=${t} onChange=${s} options=${[{v:"team",l:"\xC9quipe"},{v:"mine",l:"Mes demandes"}]} />`}
    ${i.team?a`${b("\xC0 traiter",g,"Aucune demande en attente.")}${b("\xC0 venir",$,"Aucune absence pr\xE9vue.")}
        ${u.length>0&&b("Pass\xE9es et refus\xE9es",u,"")}`:a`<button class="btn brand block big" onClick=${()=>l(!0)}><${m} n="plus" />Demander des congés</button>
        ${b("Mes demandes",r,"Aucune demande pour l'instant.")}`}
    ${n&&a`<${Z} onClose=${()=>l(!1)}><h3 style="margin-bottom:12px">Nouvelle demande</h3>
      <${xa} types=${i.types} onDone=${()=>{l(!1),t==="mine"?c():s("mine")}} /><//>`}`}var ss=["\u{1F947}","\u{1F948}","\u{1F949}"],rs=e=>e===1?"1er":`${e}e`;function os({level:e,lifetime:t}){if(!e.next)return a`<div class="s">Niveau maximum atteint 👑</div>`;let s=(t-e.from)/(e.next-e.from);return a`<div style="margin-top:8px"><${$e} pct=${Math.min(1,s)} />
    <div class="s" style="margin-top:4px">Encore ${de(e.next-t,"point")} pour devenir ${e.next_name}</div></div>`}function ka({p:e}){return e?a`<a class="card points-card" href="#/classement" style="display:block;text-decoration:none">
    <div style="display:flex;gap:12px;align-items:center">
      <div class="tile amber"><${m} n="trophy" /></div>
      <div class="grow"><div class="t">${de(e.points,"point")} ce mois</div>
        <div class="s">${e.rank?`${rs(e.rank)} sur ${e.of}`:"Pas encore class\xE9"} · Niveau ${e.level.n} · ${e.level.name}</div></div>
      <${m} n="chev" /></div>
    <${os} level=${e.level} lifetime=${e.lifetime} />
  </a>`:null}function ds(){let[e,t]=x(null),{data:s,error:n,reload:l}=M(`/points${e?`?month=${e}`:""}`,{poll:3e4});if(!s)return n?a`<${H} error=${n} reload=${l} />`:a`<${T} />`;let i=F(k.me)?"/menu":"/moi";if(!s.enabled)return a`<${I} title="Classement" backTo=${i} /><div class="card empty">Les points sont désactivés dans les réglages.</div>`;let d=s.ranking.slice(0,3).filter(r=>r.points>0),c=k.me.member;return a`
    <${I} title="Classement" backTo=${i} sub="1 tâche faite = 1 point" />
    <div class="cal-h card" style="margin-bottom:12px">
      <button class="iconbtn" aria-label="Mois précédent" onClick=${()=>t(s.prev)}><${m} n="back" /></button>
      <b style="text-transform:capitalize">${s.label}</b>
      <button class="iconbtn" style="transform:scaleX(-1)" aria-label="Mois suivant" disabled=${!s.next} onClick=${()=>t(s.next)}><${m} n="back" /></button>
    </div>
    ${["employee","extra"].includes(c.role)&&a`<div class="card dark">
      <div class="kicker" style="color:inherit;opacity:.7">${s.current?"Mon mois":s.label}</div>
      <div style="display:flex;align-items:baseline;gap:10px"><b style="font-size:40px">${s.me.points}</b><span>point${s.me.points>1?"s":""}${s.me.rank?` \xB7 ${rs(s.me.rank)} sur ${s.me.of}`:""}</span></div>
      <div class="t">Niveau ${s.me.level.n} · ${s.me.level.name}</div>
      <${os} level=${s.me.level} lifetime=${s.me.lifetime} />
    </div>`}
    ${d.length>0&&a`<div class="podium">${[1,0,2].map(r=>d[r]&&a`<div class=${`pod pod${r+1}`}>
      <div style="font-size:28px">${ss[r]}</div><${O} name=${d[r].name} small /><div class="t">${d[r].name.split(" ")[0]}</div><div class="s">${d[r].points} pts</div><div class="bar"></div></div>`)}</div>`}
    <div class="card flush">${s.ranking.length?s.ranking.map(r=>a`<div class=${`row${r.id===c.id?" cream":""}`}>
        <b style="width:34px;text-align:center">${r.rank<=3&&r.points>0?ss[r.rank-1]:r.rank}</b>
        <${O} name=${r.name} small /><div class="grow"><div class="t">${r.name}${r.id===c.id?" (moi)":""}</div><div class="s">Niv. ${r.level.n} · ${r.level.name}${r.post?` \xB7 ${r.post}`:""}</div></div>
        <b>${r.points}</b></div>`):a`<div class="empty">Personne n'a encore de points ce mois-ci.</div>`}</div>
    ${s.winners.length>0&&a`<label class="lbl">Gagnants des mois précédents</label><div class="card flush">${s.winners.map(r=>a`<div class="row"><span style="font-size:22px">🏆</span><div class="grow"><div class="t" style="text-transform:capitalize">${r.label}</div><div class="s">${r.name}${r.me?" (moi)":""}</div></div><b>${r.points} pts</b></div>`)}</div>`}
    <details class="card" style="margin-top:12px"><summary class="t" style="cursor:pointer">Les niveaux</summary>
      ${s.levels.map(r=>a`<div class="row" style="padding:8px 0"><div class="grow">${r.n}. ${r.name}</div><span class="s">${r.from} pts</span></div>`)}
      <div class="s" style="margin-top:8px">Le niveau dépend de tous vos points depuis votre arrivée. Le classement repart à zéro chaque mois ; le gagnant est annoncé le 1er.</div>
    </details>`}function cs({data:e}){let t=F(k.me),s=(e.overtime||[]).filter(l=>l.level==="red"),n=(e.overtime||[]).filter(l=>l.level==="amber");return a`
    ${t&&e.leaves_pending>0&&a`<a class="card amberbg" href="#/conges" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <${m} n="sun" /><b style="flex:1">${e.leaves_pending} demande${e.leaves_pending>1?"s":""} de congés à traiter</b><${m} n="chev" /></a>`}
    ${t&&s.length+n.length>0&&Ee(k.me)&&a`<a class=${`card ${s.length?"redbg":"amberbg"}`} href="#/heures" style="display:block;text-decoration:none">
      <div style="display:flex;gap:12px;align-items:center"><${m} n="clock" /><b style="flex:1">${s.length?`${s.length} personne${s.length>1?"s":""} \xE0 faire r\xE9cup\xE9rer`:"Heures sup \xE0 surveiller"}</b><${m} n="chev" /></div>
      <div class="chips" style="margin-top:8px;gap:6px">${[...s,...n].map(l=>a`<span class=${`badge ${l.level}`}>${l.name.split(" ")[0]} +${l.label}</span>`)}</div></a>`}
    ${e.points&&a`<${ka} p=${e.points} />`}
    ${e.away_today?.length>0&&a`<div class="s" style="margin:4px 2px 10px"><${m} n="sun" s=${14} /> Absent${e.away_today.length>1?"s":""} aujourd'hui : ${e.away_today.map(l=>`${l.name} (${l.type.toLowerCase()})`).join(", ")}</div>`}`}var $t=new WeakMap;function us(e){if(!e?.pace?.on||!e.pace.ref)return null;$t.has(e)||$t.set(e,(e.now||Date.now())-Date.now());let t=Date.now()+$t.get(e);return{...e.pace,now:t,readyAt:s=>e.pace.ref+Math.max(s.min_sec||0,e.pace.default_sec)*1e3}}function bt(e,t){let s=us(e);if(!s||t.done_at)return!1;let n=Math.ceil((s.readyAt(t)-s.now)/1e3);return n<=0?!1:(R(`Pas si vite ! \xAB ${t.title} \xBB prend au moins ${Ve(Math.max(t.min_sec||0,s.default_sec))}. Encore ${Ve(n)}.`,!0),!0)}function ps({data:e}){let[,t]=x(0),s=us(e),n=(e?.items||[]).filter(d=>!d.done_at),l=s&&n.length?Math.min(...n.map(s.readyAt)):0,i=s?Math.ceil((l-s.now)/1e3):0;return j(()=>{if(i<=0)return;let d=setTimeout(()=>t(c=>c+1),1e3);return()=>clearTimeout(d)}),!s||!n.length?null:a`<div class=${`pace ${i>0?"wait":"ok"}`} role="status">
    <${m} n="clock" s=${18} />${i>0?a`Prochaine tâche cochable dans <b>${Math.floor(i/60)}:${vt(i%60)}</b>`:"Prenez le temps de bien faire chaque point"}</div>`}var $s=(e,t)=>e.min_sec>(t?.pace?.default_sec||0)&&e.min_sec>=60?` \xB7 \u2248 ${Ve(e.min_sec)}`:"",vs=[0,30,60,120,300,600,900,1800],ms=e=>e?Ve(e):"Dur\xE9e",bs=e=>e?.done&&e.points!=null&&R(`+1 point \u2B50 \xB7 ${e.points} ce mois`);function le(e,t){for(var s in t)e[s]=t[s];return e}function Ss(e){var t=e.parentNode;t&&t.removeChild(e)}function Ds(e,t,s){var n,l,i,d={};for(i in t)i=="key"?n=t[i]:i=="ref"?l=t[i]:d[i]=t[i];if(arguments.length>2&&(d.children=arguments.length>3?tt.call(arguments,2):s),typeof e=="function"&&e.defaultProps!=null)for(i in e.defaultProps)d[i]===void 0&&(d[i]=e.defaultProps[i]);return Ue(e,d,n,l,null)}function Ue(e,t,s,n,l){var i={type:e,props:t,key:s,ref:n,__k:null,__:null,__b:0,__e:null,__d:void 0,__c:null,__h:null,constructor:void 0,__v:l??++Bs};return P.vnode!=null&&P.vnode(i),i}function et(e){return e.children}function We(e,t){this.props=e,this.context=t}function me(e,t){if(t==null)return e.__?me(e.__,e.__.__k.indexOf(e)+1):null;for(var s;t<e.__k.length;t++)if((s=e.__k[t])!=null&&s.__e!=null)return s.__e;return typeof e.type=="function"?me(e):null}function Is(e){var t,s;if((e=e.__)!=null&&e.__c!=null){for(e.__e=e.__c.base=null,t=0;t<e.__k.length;t++)if((s=e.__k[t])!=null&&s.__e!=null){e.__e=e.__c.base=s.__e;break}return Is(e)}}function gs(e){(!e.__d&&(e.__d=!0)&&Pe.push(e)&&!Qe.__r++||xs!==P.debounceRendering)&&((xs=P.debounceRendering)||Fs)(Qe)}function Qe(){for(var e;Qe.__r=Pe.length;)e=Pe.sort(function(t,s){return t.__v.__b-s.__v.__b}),Pe=[],e.some(function(t){var s,n,l,i,d,c;t.__d&&(d=(i=(s=t).__v).__e,(c=s.__P)&&(n=[],(l=le({},i)).__v=i.__v+1,Tt(c,i,l,s.__n,c.ownerSVGElement!==void 0,i.__h!=null?[d]:null,n,d??me(i),i.__h),qs(n,i),i.__e!=d&&Is(i)))})}function As(e,t,s,n,l,i,d,c,r,p){var o,g,$,u,b,v,h,_=n&&n.__k||jt,E=_.length;for(s.__k=[],o=0;o<t.length;o++)if((u=s.__k[o]=(u=t[o])==null||typeof u=="boolean"?null:typeof u=="string"||typeof u=="number"||typeof u=="bigint"?Ue(null,u,null,null,u):Array.isArray(u)?Ue(et,{children:u},null,null,null):u.__b>0?Ue(u.type,u.props,u.key,null,u.__v):u)!=null){if(u.__=s,u.__b=s.__b+1,($=_[o])===null||$&&u.key==$.key&&u.type===$.type)_[o]=void 0;else for(g=0;g<E;g++){if(($=_[g])&&u.key==$.key&&u.type===$.type){_[g]=void 0;break}$=null}Tt(e,u,$=$||Ie,l,i,d,c,r,p),b=u.__e,(g=u.ref)&&$.ref!=g&&(h||(h=[]),$.ref&&h.push($.ref,null,u),h.push(g,u.__c||b,u)),b!=null?(v==null&&(v=b),typeof u.type=="function"&&u.__k!=null&&u.__k===$.__k?u.__d=r=Rs(u,r,e):r=Ts(e,u,$,_,b,r),p||s.type!=="option"?typeof s.type=="function"&&(s.__d=r):e.value=""):r&&$.__e==r&&r.parentNode!=e&&(r=me($))}for(s.__e=v,o=E;o--;)_[o]!=null&&(typeof s.type=="function"&&_[o].__e!=null&&_[o].__e==s.__d&&(s.__d=me(n,o+1)),Ns(_[o],_[o]));if(h)for(o=0;o<h.length;o++)js(h[o],h[++o],h[++o])}function Rs(e,t,s){var n,l;for(n=0;n<e.__k.length;n++)(l=e.__k[n])&&(l.__=e,t=typeof l.type=="function"?Rs(l,t,s):Ts(s,l,l,e.__k,l.__e,t));return t}function Ts(e,t,s,n,l,i){var d,c,r;if(t.__d!==void 0)d=t.__d,t.__d=void 0;else if(s==null||l!=i||l.parentNode==null)e:if(i==null||i.parentNode!==e)e.appendChild(l),d=null;else{for(c=i,r=0;(c=c.nextSibling)&&r<n.length;r+=2)if(c==l)break e;e.insertBefore(l,i),d=i}return d!==void 0?d:l.nextSibling}function hs(e,t,s){t[0]==="-"?e.setProperty(t,s):e[t]=s==null?"":typeof s!="number"||Vs.test(t)?s:s+"px"}function Oe(e,t,s,n,l){var i;e:if(t==="style")if(typeof s=="string")e.style.cssText=s;else{if(typeof n=="string"&&(e.style.cssText=n=""),n)for(t in n)s&&t in s||hs(e.style,t,"");if(s)for(t in s)n&&s[t]===n[t]||hs(e.style,t,s[t])}else if(t[0]==="o"&&t[1]==="n")i=t!==(t=t.replace(/Capture$/,"")),t=t.toLowerCase()in e?t.toLowerCase().slice(2):t.slice(2),e.l||(e.l={}),e.l[t+i]=s,s?n||e.addEventListener(t,i?ys:fs,i):e.removeEventListener(t,i?ys:fs,i);else if(t!=="dangerouslySetInnerHTML"){if(l)t=t.replace(/xlink[H:h]/,"h").replace(/sName$/,"s");else if(t!=="href"&&t!=="list"&&t!=="form"&&t!=="tabIndex"&&t!=="download"&&t in e)try{e[t]=s??"";break e}catch{}typeof s=="function"||(s!=null&&(s!==!1||t[0]==="a"&&t[1]==="r")?e.setAttribute(t,s):e.removeAttribute(t))}}function fs(e){this.l[e.type+!1](P.event?P.event(e):e)}function ys(e){this.l[e.type+!0](P.event?P.event(e):e)}function Tt(e,t,s,n,l,i,d,c,r){var p,o,g,$,u,b,v,h,_,E,L,y=t.type;if(t.constructor!==void 0)return null;s.__h!=null&&(r=s.__h,c=t.__e=s.__e,t.__h=null,i=[c]),(p=P.__b)&&p(t);try{e:if(typeof y=="function"){if(h=t.props,_=(p=y.contextType)&&n[p.__c],E=p?_?_.props.value:p.__:n,s.__c?v=(o=t.__c=s.__c).__=o.__E:("prototype"in y&&y.prototype.render?t.__c=o=new y(h,E):(t.__c=o=new We(h,E),o.constructor=y,o.render=Ca),_&&_.sub(o),o.props=h,o.state||(o.state={}),o.context=E,o.__n=n,g=o.__d=!0,o.__h=[]),o.__s==null&&(o.__s=o.state),y.getDerivedStateFromProps!=null&&(o.__s==o.state&&(o.__s=le({},o.__s)),le(o.__s,y.getDerivedStateFromProps(h,o.__s))),$=o.props,u=o.state,g)y.getDerivedStateFromProps==null&&o.componentWillMount!=null&&o.componentWillMount(),o.componentDidMount!=null&&o.__h.push(o.componentDidMount);else{if(y.getDerivedStateFromProps==null&&h!==$&&o.componentWillReceiveProps!=null&&o.componentWillReceiveProps(h,E),!o.__e&&o.shouldComponentUpdate!=null&&o.shouldComponentUpdate(h,o.__s,E)===!1||t.__v===s.__v){o.props=h,o.state=o.__s,t.__v!==s.__v&&(o.__d=!1),o.__v=t,t.__e=s.__e,t.__k=s.__k,t.__k.forEach(function(f){f&&(f.__=t)}),o.__h.length&&d.push(o);break e}o.componentWillUpdate!=null&&o.componentWillUpdate(h,o.__s,E),o.componentDidUpdate!=null&&o.__h.push(function(){o.componentDidUpdate($,u,b)})}o.context=E,o.props=h,o.state=o.__s,(p=P.__r)&&p(t),o.__d=!1,o.__v=t,o.__P=e,p=o.render(o.props,o.state,o.context),o.state=o.__s,o.getChildContext!=null&&(n=le(le({},n),o.getChildContext())),g||o.getSnapshotBeforeUpdate==null||(b=o.getSnapshotBeforeUpdate($,u)),L=p!=null&&p.type===et&&p.key==null?p.props.children:p,As(e,Array.isArray(L)?L:[L],t,s,n,l,i,d,c,r),o.base=t.__e,t.__h=null,o.__h.length&&d.push(o),v&&(o.__E=o.__=null),o.__e=!1}else i==null&&t.__v===s.__v?(t.__k=s.__k,t.__e=s.__e):t.__e=wa(s.__e,t,s,n,l,i,d,r);(p=P.diffed)&&p(t)}catch(f){t.__v=null,(r||i!=null)&&(t.__e=c,t.__h=!!r,i[i.indexOf(c)]=null),P.__e(f,t,s)}}function qs(e,t){P.__c&&P.__c(t,e),e.some(function(s){try{e=s.__h,s.__h=[],e.some(function(n){n.call(s)})}catch(n){P.__e(n,s.__v)}})}function wa(e,t,s,n,l,i,d,c){var r,p,o,g=s.props,$=t.props,u=t.type,b=0;if(u==="svg"&&(l=!0),i!=null){for(;b<i.length;b++)if((r=i[b])&&(r===e||(u?r.localName==u:r.nodeType==3))){e=r,i[b]=null;break}}if(e==null){if(u===null)return document.createTextNode($);e=l?document.createElementNS("http://www.w3.org/2000/svg",u):document.createElement(u,$.is&&$),i=null,c=!1}if(u===null)g===$||c&&e.data===$||(e.data=$);else{if(i=i&&tt.call(e.childNodes),p=(g=s.props||Ie).dangerouslySetInnerHTML,o=$.dangerouslySetInnerHTML,!c){if(i!=null)for(g={},b=0;b<e.attributes.length;b++)g[e.attributes[b].name]=e.attributes[b].value;(o||p)&&(o&&(p&&o.__html==p.__html||o.__html===e.innerHTML)||(e.innerHTML=o&&o.__html||""))}if((function(v,h,_,E,L){var y;for(y in _)y==="children"||y==="key"||y in h||Oe(v,y,null,_[y],E);for(y in h)L&&typeof h[y]!="function"||y==="children"||y==="key"||y==="value"||y==="checked"||_[y]===h[y]||Oe(v,y,h[y],_[y],E)})(e,$,g,l,c),o)t.__k=[];else if(b=t.props.children,As(e,Array.isArray(b)?b:[b],t,s,n,l&&u!=="foreignObject",i,d,i?i[0]:s.__k&&me(s,0),c),i!=null)for(b=i.length;b--;)i[b]!=null&&Ss(i[b]);c||("value"in $&&(b=$.value)!==void 0&&(b!==e.value||u==="progress"&&!b)&&Oe(e,"value",b,g.value,!1),"checked"in $&&(b=$.checked)!==void 0&&b!==e.checked&&Oe(e,"checked",b,g.checked,!1))}return e}function js(e,t,s){try{typeof e=="function"?e(t):e.current=t}catch(n){P.__e(n,s)}}function Ns(e,t,s){var n,l;if(P.unmount&&P.unmount(e),(n=e.ref)&&(n.current&&n.current!==e.__e||js(n,null,t)),(n=e.__c)!=null){if(n.componentWillUnmount)try{n.componentWillUnmount()}catch(i){P.__e(i,t)}n.base=n.__P=null}if(n=e.__k)for(l=0;l<n.length;l++)n[l]&&Ns(n[l],t,typeof e.type!="function");s||e.__e==null||Ss(e.__e),e.__e=e.__d=void 0}function Ca(e,t,s){return this.constructor(e,s)}function Ea(e,t,s){var n,l,i;P.__&&P.__(e,t),l=(n=typeof s=="function")?null:s&&s.__k||t.__k,i=[],Tt(t,e=(!n&&s||t).__k=Ds(et,null,[e]),l||Ie,Ie,t.ownerSVGElement!==void 0,!n&&s?[s]:l?null:t.firstChild?tt.call(t.childNodes):null,i,!n&&s?s:l?l.__e:t.firstChild,n),qs(i,e)}function qt(e,t){P.__h&&P.__h(ee,e,be||t),be=0;var s=ee.__H||(ee.__H={__:[],__h:[]});return e>=s.__.length&&s.__.push({}),s.__[e]}function x(e){return be=1,Ma(Hs,e)}function Ma(e,t,s){var n=qt(st++,2);return n.t=e,n.__c||(n.__=[s?s(t):Hs(void 0,t),function(l){var i=n.t(n.__[0],l);n.__[0]!==i&&(n.__=[i,n.__[1]],n.__c.setState({}))}],n.__c=ee),n.__}function j(e,t){var s=qt(st++,3);!P.__s&&zs(s.__H,t)&&(s.__=e,s.__H=t,ee.__H.__h.push(s))}function Be(e){return be=5,Ls(function(){return{current:e}},[])}function Ls(e,t){var s=qt(st++,7);return zs(s.__H,t)&&(s.__=e(),s.__H=t,s.__h=e),s.__}function Pa(e,t){return be=8,Ls(function(){return e},t)}function Sa(){Ke.forEach(function(e){if(e.__P)try{e.__H.__h.forEach(Ge),e.__H.__h.forEach(yt),e.__H.__h=[]}catch(t){e.__H.__h=[],P.__e(t,e.__v)}}),Ke=[]}function Ge(e){var t=ee;typeof e.__c=="function"&&e.__c(),ee=t}function yt(e){var t=ee;e.__c=e.__(),ee=t}function zs(e,t){return!e||e.length!==t.length||t.some(function(s,n){return s!==e[n]})}function Hs(e,t){return typeof t=="function"?t(e):t}var tt,P,Bs,Pe,Fs,xs,Da,Ie,jt,Vs,st,ee,_s,be,Ke,xt,_t,kt,wt,Ct,Et,gt,ht,a;Ie={},jt=[],Vs=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i;tt=jt.slice,P={__e:function(e,t){for(var s,n,l;t=t.__;)if((s=t.__c)&&!s.__)try{if((n=s.constructor)&&n.getDerivedStateFromError!=null&&(s.setState(n.getDerivedStateFromError(e)),l=s.__d),s.componentDidCatch!=null&&(s.componentDidCatch(e),l=s.__d),l)return s.__E=s}catch(i){e=i}throw e}},Bs=0,We.prototype.setState=function(e,t){var s;s=this.__s!=null&&this.__s!==this.state?this.__s:this.__s=le({},this.state),typeof e=="function"&&(e=e(le({},s),this.props)),e&&le(s,e),e!=null&&this.__v&&(t&&this.__h.push(t),gs(this))},We.prototype.forceUpdate=function(e){this.__v&&(this.__e=!0,e&&this.__h.push(e),gs(this))},We.prototype.render=et,Pe=[],Fs=typeof Promise=="function"?Promise.prototype.then.bind(Promise.resolve()):setTimeout,Qe.__r=0,Da=0;be=0,Ke=[],xt=P.__b,_t=P.__r,kt=P.diffed,wt=P.__c,Ct=P.unmount;P.__b=function(e){ee=null,xt&&xt(e)},P.__r=function(e){_t&&_t(e),st=0;var t=(ee=e.__c).__H;t&&(t.__h.forEach(Ge),t.__h.forEach(yt),t.__h=[])},P.diffed=function(e){kt&&kt(e);var t=e.__c;t&&t.__H&&t.__H.__h.length&&(Ke.push(t)!==1&&_s===P.requestAnimationFrame||((_s=P.requestAnimationFrame)||function(s){var n,l=function(){clearTimeout(i),Et&&cancelAnimationFrame(n),setTimeout(s)},i=setTimeout(l,100);Et&&(n=requestAnimationFrame(l))})(Sa)),ee=void 0},P.__c=function(e,t){t.some(function(s){try{s.__h.forEach(Ge),s.__h=s.__h.filter(function(n){return!n.__||yt(n)})}catch(n){t.some(function(l){l.__h&&(l.__h=[])}),t=[],P.__e(n,s.__v)}}),wt&&wt(e,t)},P.unmount=function(e){Ct&&Ct(e);var t=e.__c;if(t&&t.__H)try{t.__H.__.forEach(Ge)}catch(s){P.__e(s,t.__v)}};Et=typeof requestAnimationFrame=="function";gt=function(e,t,s,n){var l;t[0]=0;for(var i=1;i<t.length;i++){var d=t[i++],c=t[i]?(t[0]|=d?1:2,s[t[i++]]):t[++i];d===3?n[0]=c:d===4?n[1]=Object.assign(n[1]||{},c):d===5?(n[1]=n[1]||{})[t[++i]]=c:d===6?n[1][t[++i]]+=c+"":d?(l=e.apply(c,gt(e,c,s,["",null])),n.push(l),c[0]?t[0]|=2:(t[i-2]=0,t[i]=l)):n.push(c)}return n},ht=new Map,a=function(e){var t=ht.get(this);return t||(t=new Map,ht.set(this,t)),(t=gt(this,t.get(e)||(t.set(e,t=(function(s){for(var n,l,i=1,d="",c="",r=[0],p=function($){i===1&&($||(d=d.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?r.push(0,$,d):i===3&&($||d)?(r.push(3,$,d),i=2):i===2&&d==="..."&&$?r.push(4,$,0):i===2&&d&&!$?r.push(5,0,!0,d):i>=5&&((d||!$&&i===5)&&(r.push(i,0,d,l),i=6),$&&(r.push(i,$,0,l),i=6)),d=""},o=0;o<s.length;o++){o&&(i===1&&p(),p(o));for(var g=0;g<s[o].length;g++)n=s[o][g],i===1?n==="<"?(p(),r=[r],i=3):d+=n:i===4?d==="--"&&n===">"?(i=1,d=""):d=n+d[0]:c?n===c?c="":d+=n:n==='"'||n==="'"?c=n:n===">"?(p(),i=1):i&&(n==="="?(i=5,l=d,d=""):n==="/"&&(i<5||s[o][g+1]===">")?(p(),i===3&&(r=r[0]),i=r,(r=r[0]).push(2,0,i),i=0):n===" "||n==="	"||n===`
`||n==="\r"?(p(),i=2):d+=n),i===3&&d==="!--"&&(i=4,r=r[0])}return p(),r})(e)),t),arguments,[])).length>1?t:t[0]}.bind(Ds);function re(e){Object.assign(k,e),Ye.forEach(t=>t())}function Ia(){let[,e]=x(0);return j(()=>{let t=()=>e(s=>s+1);return Ye.add(t),()=>Ye.delete(t)},[]),k}async function G(e,{method:t="GET",body:s}={}){let n={"X-Rush":"1"};s!==void 0&&(n["Content-Type"]="application/json"),k.actor&&k.actor.until>Date.now()&&(n["X-Actor"]=k.actor.token),Xe&&(n["X-Demo-As"]=Xe);let l=await fetch("/api"+e,{method:t,headers:n,body:s!==void 0?JSON.stringify(s):void 0}),i=await l.json().catch(()=>({}));if(!l.ok){let d=new Error(i.error||"Erreur r\xE9seau, r\xE9essayez");throw d.status=l.status,d.data=i,d}return i}function R(e,t=!1){Mt?.({msg:e,err:t}),clearTimeout(R.t),R.t=setTimeout(()=>Mt?.(null),t?4500:2500)}function ce(){let[e,t]=x(null);return Mt=t,e&&a`<div class="toast ${e.err?"err":""}" role="status">${e.msg}</div>`}new URLSearchParams(location.search).get("paye")&&history.replaceState(null,"","/#/abonnement?ok=1");/^\/(inscription|connexion|rejoindre)(\/|$)/.test(location.pathname)&&!location.hash&&history.replaceState(null,"","/#"+location.pathname+location.search);function Aa(){let[e,t]=x(location.hash.slice(1)||"/");return j(()=>{let s=()=>{t(location.hash.slice(1)||"/"),window.scrollTo(0,0)};return addEventListener("hashchange",s),()=>removeEventListener("hashchange",s)},[]),e}function Os(e,t){let s=e.split("/"),n=t.split("?")[0].split("/");if(s.length!==n.length)return null;let l={};for(let i=0;i<s.length;i++)if(s[i].startsWith(":"))l[s[i].slice(1)]=decodeURIComponent(n[i]);else if(s[i]!==n[i])return null;return l}function M(e,{poll:t}={}){let[s,n]=x({data:null,error:null,loading:!0}),l=Pa(()=>(e?G(e):Promise.resolve(null)).then(i=>n({data:i,error:null,loading:!1})).catch(i=>n(d=>({...d,error:i,loading:!1}))),[e]);return j(()=>{if(l(),!t||Xe)return;let i=setInterval(()=>{document.hidden||l()},t);return()=>clearInterval(i)},[l]),{...s,reload:l}}function S(){let[e,t]=x(!1);return[e,async(s,n)=>{if(!e){t(!0);try{let l=await s();return n&&R(n),l??!0}catch(l){R(l.message,!0);return}finally{t(!1)}}}]}function Ra(e,t=1600){return new Promise((s,n)=>{if(e.type==="application/pdf"){if(e.size>10*1024*1024)return n(new Error("PDF trop lourd (10 Mo max)"));let d=new FileReader;d.onload=()=>s(d.result),d.onerror=()=>n(new Error("Fichier illisible")),d.readAsDataURL(e);return}let l=new Image,i=URL.createObjectURL(e);l.onload=()=>{let d=Math.min(1,t/Math.max(l.width,l.height)),c=document.createElement("canvas");c.width=Math.round(l.width*d),c.height=Math.round(l.height*d),c.getContext("2d").drawImage(l,0,0,c.width,c.height),URL.revokeObjectURL(i),s(c.toDataURL("image/jpeg",.8))},l.onerror=()=>n(new Error("Image illisible")),l.src=i})}function Nt({accept:e="image/*",camera:t=!0}={}){return new Promise(s=>{let n=document.createElement("input");n.type="file",n.accept=e,t&&n.setAttribute("capture","environment"),n.onchange=async()=>{let l=n.files[0];if(!l)return s(null);try{s({dataUrl:await Ra(l),name:l.name})}catch(i){R(i.message,!0),s(null)}},n.click()})}async function pt(){if(!("serviceWorker"in navigator)||!("PushManager"in window))throw new Error("Notifications indisponibles ici (sur iPhone : ajoutez d'abord Rushly \xE0 l'\xE9cran d'accueil)");if(await Notification.requestPermission()!=="granted")throw new Error("Notifications refus\xE9es dans le navigateur");let e=await(await navigator.serviceWorker.ready).pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:Ws(k.me.vapid)});await w("/push/subscribe",{subscription:e.toJSON()})}function I({title:e,sub:t,kicker:s,backTo:n,close:l,right:i}){let d=n||l;return a`<div class="top">
    ${d&&a`<button class="iconbtn" aria-label=${l?"Fermer":"Retour"} onClick=${()=>Se(n||"/")}><${m} n=${l?"x":"back"} /></button>`}
    <div class="grow">
      ${s&&a`<div class="kicker">${s}</div>`}
      <h1 class=${d?"sm":""}>${e}</h1>
      ${t&&a`<div class="sub">${t}</div>`}
    </div>
    ${i}
  </div>`}function Ta({items:e,path:t}){return a`<nav class="nav"><div>${e.map(s=>{let n=s.to==="/"?t==="/":t.startsWith(s.to);return a`<a href=${"#"+s.to} class=${n?"on":""} aria-current=${n?"page":void 0}><${m} n=${s.icon} />${s.label}</a>`})}</div></nav>`}function qa({done:e,total:t}){let s=t?e/t:0,n=2*Math.PI*19;return t&&e===t?a`<div class="tile" style="background:var(--green);color:#fff;border-radius:50%"><${m} n="check" w=${3} /></div>`:a`<div class="ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="none" style="stroke:var(--soft)" stroke-width="4"/>
    <circle cx="22" cy="22" r="19" fill="none" style="stroke:var(--green)" stroke-width="4" stroke-dasharray=${`${n*s} ${n}`} stroke-linecap="round"/></svg>${e}/${t}</div>`}function Us({value:e,onChange:t,label:s="Photo",required:n}){return e?a`<div style="position:relative"><img class="photo" src=${e} alt="Photo jointe" /><button class="iconbtn" style="position:absolute;top:8px;right:8px" aria-label="Retirer la photo" onClick=${()=>t(null)}><${m} n="x" /></button></div>`:a`<button type="button" class="btn block dashed" style=${n?"border-color:var(--brand);color:var(--brand)":""} onClick=${async()=>{let l=await Nt();l&&t(l.dataUrl)}}><${m} n="camera" />${s}</button>`}var Ye,k,Xe,w,B,Mt,A,Se,K,Me,C,ge,Te,W,he,z,Pt,ue,V,qe,F,Ee,Y,Ws,ks,m,T,H,Gs,Lt,$e,J,X,Js,Q,Z,O,oe,ve;Ye=new Set,k={me:null,actor:null};Xe=new URLSearchParams(location.search).get("as");w=(e,t={})=>G(e,{method:"POST",body:t}),B=async()=>re({me:await G("/me")});A=e=>{location.hash="#"+e},Se=(e="/")=>history.length>1?history.back():A(e);K=()=>new URLSearchParams(location.hash.split("?")[1]||"");Me=e=>String(e).padStart(2,"0"),C=e=>{let t=new Date(e);return`${t.getHours()}h${Me(t.getMinutes())}`},ge=e=>{let t=Math.round((Date.now()-e)/6e4);return t<1?"\xE0 l'instant":t<60?`il y a ${t} min`:C(e)},Te=e=>new Date(e).toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}),W=e=>new Date(e).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"}),he=e=>new Date(e+"T12:00"),z=(e=Date.now())=>{let t=new Date(e);return`${t.getFullYear()}-${Me(t.getMonth()+1)}-${Me(t.getDate())}`},Pt=(e="")=>e.split(/\s+/).filter(Boolean).map(t=>t[0]).join("").slice(0,2).toUpperCase()||"?",ue=e=>`${String(Math.round(e*10)/10).replace(".",",")} \xB0C`,V=e=>{let t=Math.max(0,Math.round(e/6e4));return`${Math.floor(t/60)}h${Me(t%60)}`},qe=(e="")=>e.charAt(0).toUpperCase()+e.slice(1),F=e=>["owner","manager"].includes(e?.member?.role),Ee=e=>e?.est?.plan==="pro",Y={owner:"G\xE9rant",manager:"Manager",employee:"Employ\xE9",extra:"Extra",hr:"RH / Administratif"};Ws=e=>{let t=atob((e+"=".repeat((4-e.length%4)%4)).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(t,s=>s.charCodeAt(0))};ks={home:"M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",tasks:"M4 4h16v16H4z M8 12l3 3 5-6",alert:"M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z M12 9v4 M12 17h.01",swap:"M4 8h16 M16 4l4 4-4 4 M20 16H4 M8 12l-4 4 4 4",userplus:"M15 20c0-3-2.7-5-6-5s-6 2-6 5 M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M19 8v6 M16 11h6",plus:"M12 5v14 M5 12h14",minus:"M5 12h14",back:"M15 18l-6-6 6-6",chev:"M9 6l6 6-6 6",x:"M6 6l12 12 M18 6 6 18",check:"M5 12l5 5 9-10",camera:"M4 8h3l2-3h6l2 3h3v11H4z M12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",bell:"M6 16v-5a6 6 0 1 1 12 0v5l2 2H4z M10 21a2 2 0 0 0 4 0",send:"M22 2 11 13 M22 2l-7 20-4-9-9-4z",thermo:"M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0z",user:"M20 21c0-3.3-3.6-6-8-6s-8 2.7-8 6 M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z",users:"M16 21c0-2.8-2.7-5-6-5s-6 2.2-6 5 M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M21 21c0-2.4-1.5-4.3-3.6-4.8 M15.5 4.2a4 4 0 0 1 0 7.6",flame:"M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z",bar:"M5 3h14l-7 8z M12 11v9 M8 21h8",wrench:"M15 4a5 5 0 0 0-4.6 6.9L3 18.3 5.7 21l7.4-7.4A5 5 0 0 0 20 9l-3 3-3-3 3-3a5 5 0 0 0-2-2z",shield:"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",clock:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2",msg:"M4 4h16v12H8l-4 4z",download:"M12 4v11 M7 10l5 5 5-5 M5 20h14",calendar:"M4 6h16v15H4z M4 10h16 M8 3v4 M16 3v4",file:"M6 3h8l5 5v13H6z M14 3v5h5",box:"M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10",gear:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12 2v3 M12 19v3 M4.9 4.9l2.1 2.1 M17 17l2.1 2.1 M2 12h3 M19 12h3 M4.9 19.1 7 17 M17 7l2.1-2.1",card:"M3 6h18v12H3z M3 10h18",tablet:"M5 3h14v18H5z M11 18h2",sun:"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 1v2 M12 21v2 M4.2 4.2l1.4 1.4 M18.4 18.4l1.4 1.4 M1 12h2 M21 12h2 M4.2 19.8l1.4-1.4 M18.4 5.6l1.4-1.4",trophy:"M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M7 6H4v1a3 3 0 0 0 3 3 M17 6h3v1a3 3 0 0 1-3 3",star:"M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.2-.9z",lock:"M6 11h12v10H6z M8 11V8a4 4 0 0 1 8 0v3",info:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v6 M12 7.5v.5",trash:"M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14",bowl:"M3 11h18a9 9 0 0 1-18 0z M8 7c0-2 2-2 2-4 M13 7c0-2 2-2 2-4",ban:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M5.6 5.6l12.8 12.8",excl:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v6 M12 16.5v.5",logout:"M9 21H4V3h5 M16 17l5-5-5-5 M21 12H9",copy:"M8 8h12v12H8z M4 16V4h12",list:"M9 6h11 M9 12h11 M9 18h11 M4 6h.01 M4 12h.01 M4 18h.01"},m=({n:e,s:t=22,w:s=2,fill:n})=>a`<svg class="ic" viewBox="0 0 24 24" width=${t} height=${t} fill=${n?"currentColor":"none"} stroke="currentColor" stroke-width=${s} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${ks[e]} /></svg>`,T=()=>a`<div class="loading">Chargement…</div>`,H=({error:e,reload:t})=>a`<div class="card redbg"><b>${e.message}</b>${t&&a`<div style="margin-top:10px"><button class="btn small" onClick=${t}>Réessayer</button></div>`}</div>`;Gs=()=>a`<a class="fab" href="#/signaler"><${m} n="alert" />Signaler</a>`,Lt=({on:e,late:t,big:s,onClick:n,label:l})=>a`<button class="check ${s?"big":""} ${e?"on":""} ${t&&!e?"late":""}" aria-pressed=${!!e} aria-label=${l||"Cocher"} onClick=${n}>${e&&a`<${m} n="check" s=${s?24:18} w=${3} />`}</button>`;$e=({pct:e,orange:t})=>a`<div class="progress ${t?"orange":""}"><i style=${`width:${Math.round(e*100)}%`}></i></div>`,J=({options:e,value:t,onChange:s,brand:n,scroll:l})=>a`<div class="chips ${l?"scroll":""}">${e.map(i=>{let d=typeof i=="string"?i:i.v,c=typeof i=="string"?i:i.l;return a`<button type="button" class="chip ${t===d?"on":""} ${n?"brand":""}" aria-pressed=${t===d} onClick=${()=>s(d)}>${i.icon&&a`<${m} n=${i.icon} s=${18} />`}${c}</button>`})}</div>`,X=({options:e,value:t,onChange:s})=>a`<div class="seg" role="tablist">${e.map(n=>a`<button role="tab" class=${t===n.v?"on":""} aria-selected=${t===n.v} onClick=${()=>s(n.v)}>${n.l}</button>`)}</div>`;Js=({id:e,alt:t="Photo"})=>e?a`<a href=${`/api/files/${e}`} target="_blank" rel="noopener"><img class="photo" src=${`/api/files/${e}`} alt=${t} loading="lazy" /></a>`:null,Q=({children:e,hint:t})=>a`<div class="bottom"><div>${e}${t&&a`<div class="hint">${t}</div>`}</div></div>`,Z=({children:e,onClose:t})=>a`<div class="modal" onClick=${s=>s.target===s.currentTarget&&t()}><div role="dialog" aria-modal="true">${e}</div></div>`,O=({name:e,grey:t,small:s,href:n,dot:l})=>n?a`<a class="avatar ${t?"grey":""} ${s?"small":""}" href=${n} aria-label="Menu">${Pt(e)}${l?a`<span class="dot">${l}</span>`:""}</a>`:a`<div class="avatar ${t?"grey":""} ${s?"small":""}">${Pt(e)}</div>`,oe={Client:{icon:"user",tile:"blue"},Cuisine:{icon:"flame",tile:"green"},Bar:{icon:"bar",tile:"brand"},Technique:{icon:"wrench",tile:"dark"},S\u00E9curit\u00E9:{icon:"shield",tile:"redl"}},ve={plat:{l:"Plat",icon:"bowl",badge:"green"},epuise:{l:"\xC9puis\xE9",icon:"ban",badge:""},allergie:{l:"Allergie",icon:"excl",badge:"red"},vip:{l:"VIP / Groupe",icon:"star",badge:"blue"},consigne:{l:"Consigne",icon:"msg",badge:"amber"}};async function Ze(e,t,s){let n;if(!e.done_at&&e.photo_required){let i=await Nt();if(!i)return R("Photo de preuve demand\xE9e",!0);n=i.dataUrl}let l=await s(()=>w(`/tasks/${e.id}/toggle`,{photo:n}));l&&(bs(l),t())}var fe=e=>e.member?.role==="extra"&&e.shift?.state==="active";function Qs({brand:e}){let[t,s]=S();return a`<button class="btn ${e?"brand":""} block big" disabled=${t} onClick=${async()=>{let n=await s(()=>w("/extra/extend"));n&&(await B(),A("/"),R(`Service rallong\xE9 : \xE9cran ouvert jusqu'\xE0 ${C(n.until)}`))}}><${m} n="clock" />Je n'ai pas fini · Rallonger d'1 h</button>`}function ja(){let e=k.me.shift,t=Date.now();return!fe(k.me)||!e.end||t<e.end||e.until-t>(e.extended?18e5:36e5)?null:a`<div class="card amberbg"><div class="t">Votre service devait finir à ${C(e.end)}</div>
    <div class="s" style="margin:2px 0 12px">Cet écran se ferme à ${C(e.until)}.</div><${Qs} /></div>`}function Na({punched:e}){let t=k.me.shift;return t?.state!=="ended"?null:a`<div class="card" style="border:2px solid var(--brand)"><div class="kicker">${t.post} · ${C(t.start)} – ${C(t.end)}</div>
    <h3 style="margin:4px 0">Votre service est terminé</h3>
    <div class="s" style="margin-bottom:14px">L'écran de service s'est fermé à ${C(t.until)}. ${e?"Vous \xEAtes toujours point\xE9(e) : pensez \xE0 pointer votre d\xE9part.":"Merci et bon repos !"}</div>
    <${Qs} brand />
    ${e&&a`<a class="btn dark block" style="margin-top:10px" href="#/moi">Pointer mon départ</a>`}
    <div class="s" style="margin-top:10px">Le manager est prévenu si vous rallongez.</div></div>`}function ft(){let e=k.me,{data:t,error:s,reload:n}=M("/home",{poll:2e4}),[,l]=S(),i=t?.infos?.map(r=>r.id).join(",");if(j(()=>{i&&w("/infos/read",{ids:i.split(",").map(Number)}).catch(()=>{})},[i]),!t)return s?a`<${H} error=${s} reload=${n} />`:a`<${T} />`;let d=F(e),c=Date.now();return a`
    <div class="top">
      <div class="grow">
        <div class="kicker">Rushly · ${W(c)}</div>
        <h1>${je(t.service)}</h1>
        <div class="meta"><span><${m} n="clock" s=${16} />Fin à ${C(t.service.end)}</span>${a`<span><${m} n="users" s=${16} />${t.present} / ${t.staff} présents</span>`}</div>
      </div>
      <${O} name=${e.member.name} href=${d?"#/menu":"#/moi"} dot=${e.unread||null} />
    </div>

    ${d&&t.pending_punches>0&&a`<a class="card dark" href="#/depointages" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <${m} n="clock" /><b style="flex:1">${t.pending_punches} dépointage${t.pending_punches>1?"s":""} à valider</b><${m} n="chev" /></a>`}

    <${ja} />
    <${ut} staff=${t.staff} />

    <${cs} data=${t} />

    ${t.incidents_total>0&&a`<div class="card flush">
      <div style="padding:16px 16px 4px"><h3>Incidents ouverts <span class="count">${t.incidents_total}</span></h3></div>
      <div style="padding:0 12px 12px">${t.incidents.map(r=>a`<a href=${`#/incidents/${r.id}`} class="row ${r.urgent?"red":""}" style="border-radius:12px;border:0;margin-top:6px">
        <div class="tile ${r.urgent?"red":oe[r.category].tile}"><${m} n=${r.title.includes("\xB0C")?"thermo":oe[r.category].icon} /></div>
        <div class="grow"><div class="t">${r.title}</div><div class="s ${r.urgent?"red":""}">${r.category} · ${ge(r.created_at)}</div></div>
        ${r.urgent?a`<span class="urgent">URGENT</span>`:""}</a>`)}</div>
      ${t.incidents_total>t.incidents.length&&a`<a class="row" href="#/incidents" style="min-height:44px;justify-content:center;color:var(--brand);font-weight:700">Voir les ${t.incidents_total} incidents</a>`}
    </div>`}

    ${t.late.map(r=>a`<div class="card amberbg" style="display:flex;gap:12px;align-items:center">
      <div style="flex:1"><div class="kicker">En retard · prévu ${C(r.due_at)}</div><div class="t">${r.title}</div><div class="s">${r.who}</div></div>
      <button class="btn" style="color:var(--ink)" onClick=${()=>Ze(r,n,l)}><${m} n="check" />Fait</button></div>`)}

    ${(t.checklists.length>0||t.hygiene?.total>0)&&a`<div class="card"><h3>Checklists du service</h3>
      ${t.checklists.map(r=>{let p=r.after_at&&r.after_at>c&&!r.done;return a`<a href=${`#/checklist/${r.id}`} style="display:block;text-decoration:none;margin:12px 0;${p?"color:var(--muted)":""}">
          <div style="display:flex;justify-content:space-between"><span>${r.title}${p?` \xB7 \xE0 partir de ${C(r.after_at)}`:""}</span><b>${Math.round(r.done/(r.total||1)*100)} %</b></div>
          <${$e} pct=${r.done/(r.total||1)} /></a>`})}
      ${t.hygiene?.total>0&&a`<a href="#/hygiene" style="display:block;text-decoration:none;margin:12px 0">
        <div style="display:flex;justify-content:space-between"><span>Relevés températures</span><b>${t.hygiene.done} / ${t.hygiene.total}</b></div>
        <${$e} pct=${t.hygiene.done/t.hygiene.total} orange /></a>`}
    </div>`}

    ${t.handover&&a`<a class="card" href="#/passation" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <div class="tile brand"><${m} n="swap" /></div>
      <div style="flex:1"><div class="t">Passation du ${t.handover.service_name.toLowerCase()}</div><div class="s">${t.handover.points} point${t.handover.points>1?"s":""} · par ${t.handover.author}, ${C(t.handover.published_at)}</div></div>
      <span class="badge ${t.handover.read?"green":"amber"}">${t.handover.read?"Lue":"Non lue"}</span></a>`}

    <div style="display:flex;justify-content:space-between;align-items:center;margin:18px 2px 8px"><b style="color:var(--muted)">Infos du jour</b>
      ${d&&a`<a class="link" href="#/infos">+ Ajouter</a>`}</div>
    ${t.infos.length?a`<div class="chips">${t.infos.map(r=>a`<a href="#/infos" class="badge ${ve[r.kind].badge}" style="font-size:14px;padding:7px 12px;font-weight:600;text-decoration:none">${ve[r.kind].l} · ${r.text}</a>`)}</div>`:a`<div class="s">Aucune info pour aujourd'hui.</div>`}`}function La(){let e=k.me,[t,s]=x(k.me.member.post?"mine":"all"),{data:n,error:l,reload:i}=M(`/tasks?scope=${t}`,{poll:3e4}),[,d]=S(),c=Date.now(),r=o=>o.total&&o.done===o.total?a`<div class="s green">Terminée · ${C(o.last_done)}</div>`:o.after_at&&o.after_at>c?a`<div class="s">À partir de ${C(o.after_at)}</div>`:a`<div class="s ${o.before_at&&o.before_at<c?"red":""}">${o.before_at?`Avant ${C(o.before_at)}`:o.zone}</div>`,p=(o,g)=>a`<div class="row ${g?"late":""}">
    <${Lt} big on=${!!o.done_at} late=${g} label=${o.title} onClick=${()=>Ze(o,i,d)} />
    <div class="grow"><div class="t n">${o.title}</div>
      <div class="s">${o.done_at?`${o.done_name} \xB7 ${C(o.done_at)}`:[o.due_at&&(g?`Pr\xE9vu ${C(o.due_at)}`:C(o.due_at)),o.who&&(o.assignee_id?o.who:`Poste ${o.who}`)].filter(Boolean).join(" \xB7 ")}
      ${o.photo_required&&!o.done_at?a` · <span style="display:inline-flex;vertical-align:middle"><${m} n="camera" s=${14} /></span> photo`:""}</div></div>
    ${o.priority==="haute"&&!o.done_at&&a`<span class="badge amber">Haute</span>`}
  </div>`;return a`
    <${I} title="Tâches" kicker=${n?`${je(n.service)} \xB7 ${W(c)}`:""}
      right=${F(e)&&a`<a class="iconbtn dark" href="#/tache/nouvelle" aria-label="Nouvelle tâche"><${m} n="plus" s=${26} /></a>`} />
    <${X} value=${t} onChange=${s} options=${[{v:"mine",l:Ks(e)},{v:"all",l:"Tous postes"},{v:"done",l:"Termin\xE9es"}]} />
    ${n?n.hidden?a`<div class="card empty">Les tâches s'affichent 1 h avant votre service.</div>`:a`
      ${t!=="done"&&n.late.length>0&&a`<div class="sec red">En retard · ${n.late.length}</div>
        <div class="card flush" style="border-color:var(--warn)">${n.late.map(o=>p(o,!0))}</div>`}
      ${n.checklists.length>0&&a`<div class="sec">Checklists du service</div><div class="card flush">
        ${n.checklists.map(o=>a`<a class="row" href=${`#/checklist/${o.id}`}><${qa} done=${o.done} total=${o.total} />
          <div class="grow"><div class="t">${o.title}</div>${r(o)}</div><${m} n="chev" /></a>`)}</div>`}
      ${t!=="done"?a`<div class="sec">À faire · ${n.todo.length}</div>
        ${n.todo.length?a`<div class="card flush">${n.todo.map(o=>p(o,!1))}</div>`:a`<div class="card empty">Rien à faire pour l'instant.</div>`}`:a`<div class="sec">Tâches terminées · ${n.done.length}</div>
        ${n.done.length?a`<div class="card flush">${n.done.map(o=>p(o,!1))}</div>`:a`<div class="card empty">Aucune tâche terminée.</div>`}`}
    `:l?a`<${H} error=${l} reload=${i} />`:a`<${T} />`}`}function za({id:e}){let{data:t,error:s,reload:n}=M(`/checklists/${e}`,{poll:2e4}),[,l]=S();if(!t)return s?a`<${H} error=${s} reload=${n} />`:a`<${T} />`;let i=t.items.filter(c=>c.done_at).length,d=i/(t.items.length||1);return a`
    <${I} backTo="/taches" title=${t.title} sub=${`Poste ${t.zone}${t.before_at?` \xB7 avant ${C(t.before_at)}`:""}${t.after_at?` \xB7 \xE0 partir de ${C(t.after_at)}`:""}`} />
    <div style="display:flex;justify-content:space-between;font-size:15px"><span>${i} sur ${t.items.length} faites</span><b>${Math.round(d*100)} %</b></div>
    <div style="margin-bottom:16px"><${$e} pct=${d} /></div>
    <${ps} data=${t} />
    <div class="card flush">${t.items.map(c=>a`<div class="row ${c.done_at?"":"cream"}">
      <${Lt} big on=${!!c.done_at} label=${c.title} onClick=${()=>bt(t,c)||Ze(c,n,l)} />
      <div class="grow"><div class="t ${c.done_at?"n":""}">${c.title}</div>
        ${c.done_at?a`<div class="s">${c.done_name} · ${C(c.done_at)}${c.photo_file?a` · <a href=${`/api/files/${c.photo_file}`} target="_blank">photo</a>`:""}</div>`:a`<div class="s ${c.photo_required?"brand":""}">${c.photo_required?"Photo de preuve demand\xE9e":"\xC0 faire"}${$s(c,t)}</div>`}</div>
      ${!c.done_at&&!!c.photo_required&&a`<button class="btn dark small" onClick=${()=>bt(t,c)||Ze(c,n,l)}><${m} n="camera" s=${18} />Photo</button>`}
    </div>`)}</div>
    <a class="btn block" href="#/signaler" style="margin-top:16px"><span style="color:var(--brand)"><${m} n="alert" /></span>Un problème ? Signaler</a>`}function Ha(){let e=k.me.est.settings.posts,t=M("/team"),[s,n]=x({title:"",post:e[0],assignee_id:null,due:"end",time:"",priority:"normale",photo_required:!1}),[l,i]=x(!1),[d,c]=S(),r=u=>b=>n({...s,[u]:b}),p=()=>{if(s.due==="15")return Date.now()+15*6e4;if(s.due==="60")return Date.now()+36e5;if(s.due==="end")return k.me.service.end;if(s.due==="time"&&s.time){let[u,b]=s.time.split(":"),v=new Date;return v.setHours(+u,+b,0,0),v<Date.now()-6*36e5&&v.setDate(v.getDate()+1),v.getTime()}return null},o=t.data?.find(u=>u.id===s.assignee_id),g=s.assignee_id?o?.name:{Plonge:"la Plonge",Bar:"le Bar",Salle:"la Salle",Cuisine:"la Cuisine"}[s.post]||s.post,$=async()=>{if(!s.title.trim())return R("\xC9crivez la t\xE2che",!0);await c(()=>w("/tasks",{title:s.title,post:s.assignee_id?"":s.post,assignee_id:s.assignee_id,due_at:p(),priority:s.priority,photo_required:s.photo_required}),"T\xE2che cr\xE9\xE9e")&&A("/taches")};return a`<div class="app nonav" style="padding:0">
    <${I} close title="Nouvelle tâche" />
    <label class="lbl">Quoi ?</label>
    <input class="input strong" value=${s.title} onInput=${u=>r("title")(u.target.value)} placeholder="Dresser la salle du fond" />
    <label class="lbl">Pour qui ?</label>
    <div class="chips">${e.map(u=>a`<button class="chip ${!s.assignee_id&&s.post===u?"on":""}" onClick=${()=>n({...s,post:u,assignee_id:null})}>${u}</button>`)}
      <button class="chip ${s.assignee_id?"on":""}" onClick=${()=>i(!l)}><${m} n="user" s=${18} />${o?o.name:"Une personne"}</button></div>
    ${l&&a`<div class="card flush" style="margin-top:10px">${(t.data||[]).filter(u=>u.active&&u.role!=="hr").map(u=>a`<button class="row" onClick=${()=>{n({...s,assignee_id:u.id}),i(!1)}}>
      <${O} name=${u.name} grey small /><div class="grow"><div class="t">${u.name}</div><div class="s">${u.post||""}</div></div></button>`)}</div>`}
    <div class="s" style="margin-top:8px">${s.assignee_id?`Seul(e) ${o?.name} la verra.`:`Tout le monde au poste ${s.post} la verra, extras compris.`}</div>
    <label class="lbl">Avant quelle heure ?</label>
    <div class="chips">
      ${[["15","Dans 15 min"],["60","Dans 1 h"]].map(([u,b])=>a`<button class="chip ${s.due===u?"on":""}" onClick=${()=>r("due")(u)}>${b}</button>`)}
      <input type="time" class="chip ${s.due==="time"?"on":""}" style="width:120px" value=${s.time} aria-label="Heure précise" onInput=${u=>n({...s,due:"time",time:u.target.value})} />
      <button class="chip ${s.due==="end"?"on":""}" onClick=${()=>r("due")("end")}>Fin du service</button>
    </div>
    <label class="lbl">Priorité</label>
    <div class="split"><button class="btn ${s.priority==="normale"?"dark":""}" onClick=${()=>r("priority")("normale")}>Normale</button>
      <button class="btn ${s.priority==="haute"?"brand":""}" onClick=${()=>r("priority")("haute")}>Haute</button></div>
    <label class="card" style="display:flex;gap:12px;align-items:center;margin-top:16px;cursor:pointer"><${m} n="camera" /><b style="flex:1">Demander une photo de preuve</b>
      <input type="checkbox" style="width:24px;height:24px" checked=${s.photo_required} onChange=${u=>r("photo_required")(u.target.checked)} /></label>
    <${Q}><button class="btn block big brand" disabled=${d} onClick=${$}>Créer et prévenir ${g}</button>
      <div class="hint"><a class="link" href="#/modele/nouveau">Tâche qui revient ? Créer un modèle de checklist</a></div><//>
  </div>`}function Ba(){let{data:e,error:t,reload:s}=M("/templates"),n=k.me.est.settings.services,l=i=>i.services==="all"?"Tous les services":i.services.split(",").map(d=>n.find(c=>c.id===d)?.name||d).join(", ");return a`<${I} backTo="/menu" title="Checklists" sub="Modèles créés une fois, générés à chaque service" />
    ${e?a`
      ${["service","nettoyage"].map(i=>a`<div class="sec">${i==="service"?"Service":"Plan de nettoyage (HACCP)"}</div>
        <div class="card flush">${e.filter(d=>d.kind===i).map(d=>a`<a class="row" href=${`#/modele/${d.id}`}>
          <div class="tile"><${m} n=${i==="service"?"list":"shield"} /></div>
          <div class="grow"><div class="t">${d.title}</div><div class="s">${d.zone} · ${l(d)} · ${d.items.length} points · ${d.days==="1111111"?"tous les jours":d.days.split("").map((c,r)=>c==="1"?zt[r]:"\xB7").join(" ")}</div></div><${m} n="chev" /></a>`)}
          ${!e.some(d=>d.kind===i)&&a`<div class="empty">Aucun modèle</div>`}</div>`)}`:t?a`<${H} error=${t} reload=${s} />`:a`<${T} />`}
    <${Q}><a class="btn block big brand" href="#/modele/nouveau">+ Nouveau modèle</a><//>`}function Fa({id:e}){let t=e==="nouveau",{data:s}=M(t?null:"/templates"),n=k.me.est.settings.services,[l,i]=x(null),[d,c]=S();if(j(()=>{if(t)i({title:"",zone:"Salle",kind:"service",days:"1111111",services:"all",before_time:"",after_time:"",items:[{label:"",photo:!1}]});else if(s){let v=s.find(h=>h.id===Number(e));v&&i({...v,before_time:v.before_time||"",after_time:v.after_time||""})}},[s]),!l)return a`<${T} />`;let r=v=>h=>i({...l,[v]:h}),p=(v,h)=>r("items")(l.items.map((_,E)=>E===v?{..._,...h}:_)),o=(v,h)=>{let _=[...l.items],[E]=_.splice(v,1);_.splice(v+h,0,E),r("items")(_)},g=l.services==="all"?n.map(v=>v.id):l.services.split(","),$=v=>{let h=g.includes(v)?g.filter(_=>_!==v):[...g,v];h.length&&r("services")(h.length===n.length?"all":h.join(","))},u=async()=>{await c(()=>G(t?"/templates":`/templates/${e}`,{method:t?"POST":"PUT",body:l}),"Mod\xE8le enregistr\xE9")&&A("/modeles")},b=async()=>{confirm("Supprimer ce mod\xE8le ? Les checklists d\xE9j\xE0 g\xE9n\xE9r\xE9es restent.")&&await c(()=>G(`/templates/${e}`,{method:"DELETE"}),"Mod\xE8le supprim\xE9")&&A("/modeles")};return a`<div class="app nonav" style="padding:0">
    <${I} backTo="/modeles" title="Modèle de checklist" sub="Créé une fois, généré à chaque service" />
    <input class="input strong" style="border:2px solid var(--ink)" placeholder="Mise en place salle" value=${l.title} onInput=${v=>r("title")(v.target.value)} />
    <label class="lbl">Type</label>
    <${X} value=${l.kind} onChange=${r("kind")} options=${[{v:"service",l:"Service"},{v:"nettoyage",l:"Nettoyage (HACCP)"}]} />
    <label class="lbl" style="margin-top:0">Zone</label>
    <${J} value=${l.zone} onChange=${r("zone")} options=${["Salle","Bar","Cuisine","Terrasse","Plonge"]} />
    <label class="lbl">Quand ?</label>
    <div class="days">${zt.map((v,h)=>a`<button class=${l.days[h]==="1"?"on":""} aria-pressed=${l.days[h]==="1"} onClick=${()=>r("days")(l.days.split("").map((_,E)=>E===h?_==="1"?"0":"1":_).join(""))}>${v}</button>`)}</div>
    <div class="split" style="margin-top:10px">${n.map(v=>a`<button class="btn ${g.includes(v.id)?"dark":""}" onClick=${()=>$(v.id)}>${v.name}</button>`)}</div>
    <div class="split" style="margin-top:4px">
      <div><label class="lbl">À finir avant</label><input type="time" class="input" value=${l.before_time} onInput=${v=>r("before_time")(v.target.value)} /></div>
      <div><label class="lbl">À partir de</label><input type="time" class="input" value=${l.after_time} onInput=${v=>r("after_time")(v.target.value)} /></div>
    </div>
    <label class="lbl">Points à cocher · ${l.items.filter(v=>v.label.trim()).length}</label>
    <div class="card flush">${l.items.map((v,h)=>a`<div class="row" style="min-height:56px;padding:8px 10px;gap:6px">
      <div style="display:flex;flex-direction:column">
        <button class="link" style="text-decoration:none;color:var(--muted)" disabled=${h===0} aria-label="Monter" onClick=${()=>o(h,-1)}>▲</button>
        <button class="link" style="text-decoration:none;color:var(--muted)" disabled=${h===l.items.length-1} aria-label="Descendre" onClick=${()=>o(h,1)}>▼</button></div>
      <input class="input" style="border:0;min-height:44px;padding:8px" placeholder="Nouveau point" value=${v.label} onInput=${_=>p(h,{label:_.target.value})} />
      <select class="chip ${v.min_sec?"on":""}" style="padding:6px 6px;max-width:92px" title="Durée minimale : on ne peut pas cocher ce point plus vite" aria-label="Durée minimale"
        value=${v.min_sec||0} onChange=${_=>p(h,{min_sec:Number(_.target.value)})}>${vs.map(_=>a`<option value=${_}>${ms(_)}</option>`)}</select>
      <button class="chip ${v.photo?"on brand":""}" style="padding:6px 10px" aria-pressed=${v.photo} title="Photo de preuve" aria-label="Photo de preuve" onClick=${()=>p(h,{photo:!v.photo})}><${m} n="camera" s=${16} /></button>
      <button class="iconbtn" style="width:40px;height:40px;border:0" aria-label="Supprimer le point" onClick=${()=>r("items")(l.items.filter((_,E)=>E!==h))}><${m} n="trash" s=${18} /></button>
    </div>`)}</div>
    <button class="btn block dashed" onClick=${()=>r("items")([...l.items,{label:"",photo:!1}])}>+ Ajouter un point</button>
    ${!t&&a`<div style="text-align:center;margin-top:18px"><button class="link red" onClick=${b}>Supprimer ce modèle</button></div>`}
    <${Q}><button class="btn block big brand" disabled=${d} onClick=${u}>Enregistrer le modèle</button><//>
  </div>`}function Va(){let e=k.me,[t,s]=x({category:null,title:"",photo:null,urgent:!1,description:""}),[n,l]=x(!1),[i,d]=S(),c=p=>o=>s({...t,[p]:o}),r=async()=>{await d(()=>w("/incidents",t),t.urgent?"Incident urgent envoy\xE9, les managers sont pr\xE9venus":"Incident signal\xE9")&&(k.onSignalDone?k.onSignalDone():A("/incidents"))};return a`<div class="app nonav" style="padding:0">
    <${I} backTo="/" title="Signaler" sub=${`${je(e.service)}${e.member?.post?` \xB7 ${e.member.post}`:""} \xB7 ${C(Date.now())}`} />
    <div class="sec" style="margin-top:0">1 · Catégorie</div>
    <div class="grid3">${Object.keys(oe).map(p=>a`<button class="cat ${t.category===p?"on":""}" aria-pressed=${t.category===p} onClick=${()=>s({...t,category:p,title:t.category===p?t.title:""})}>
      <span style=${t.category===p?"":`color:${Xs[p]}`}><${m} n=${oe[p].icon} s=${26} /></span>${p}</button>`)}</div>
    <div class="sec">2 · En quelques mots</div>
    <input class="input strong" style=${t.title?"border:2px solid var(--ink)":""} placeholder="Ex. : frigo du bar à 7 °C" value=${t.title} maxlength="120" onInput=${p=>c("title")(p.target.value)} />
    ${t.category&&a`<div class="chips" style="margin-top:10px">${Ys[t.category].map(p=>a`<button class="chip ${t.title===p?"on":""}" onClick=${()=>c("title")(p)}>${p}</button>`)}</div>`}
    ${n?a`<textarea class="input" style="margin-top:12px" placeholder="Détails (facultatif)" value=${t.description} onInput=${p=>c("description")(p.target.value)} />`:a`<div style="margin-top:10px"><button class="link" onClick=${()=>l(!0)}>+ Ajouter une description</button></div>`}
    <div class="split" style="margin-top:16px;align-items:start">
      <${Us} value=${t.photo} onChange=${c("photo")} />
      <button class="btn ${t.urgent?"redfill":"redo"}" aria-pressed=${t.urgent} onClick=${()=>c("urgent")(!t.urgent)}><${m} n="bell" />Urgent</button>
    </div>
    ${t.urgent&&a`<div class="s red" style="margin-top:8px">Urgent : les managers sont notifiés tout de suite.</div>`}
    <${Q} hint="Photo et description facultatives"><button class="btn block big brand" disabled=${i||!t.category||!t.title.trim()} onClick=${r}><${m} n="send" />Envoyer</button><//>
  </div>`}function Oa(){let[e,t]=x("open"),{data:s,error:n,reload:l}=M("/incidents",{poll:2e4}),i=d=>d.status==="r\xE9solu"?a`<a class="row" href=${`#/incidents/${d.id}`}><div class="tile green"><${m} n="check" /></div>
        <div class="grow"><div class="t">${d.title}</div><div class="s">${d.category} · « ${d.resolution} » · ${d.resolved_name}, ${C(d.resolved_at)}</div></div></a>`:a`<a class="row ${d.urgent?"red":""}" href=${`#/incidents/${d.id}`}><div class="tile ${d.urgent?"red":oe[d.category].tile}"><${m} n=${oe[d.category].icon} /></div>
        <div class="grow"><div class="t">${d.title}</div><div class="s ${d.urgent?"red":""}">${d.category} · ${d.by} · ${C(d.created_at)}</div></div>
        ${d.urgent?a`<span class="urgent">URGENT</span>`:a`<${m} n="chev" />`}</a>`;return a`<${I} title="Incidents" kicker=${`${je(k.me.service)} \xB7 ${W(Date.now())}`} />
    ${s?a`
      <${X} value=${e} onChange=${t} options=${[{v:"open",l:`Ouverts (${s.open.length})`},{v:"resolved",l:`R\xE9solus (${s.resolved.length})`}]} />
      ${e==="open"?a`
        ${s.open.length?s.open.map(d=>a`<div class="card flush" style=${d.urgent?"border-color:var(--alert)":""}>${i(d)}</div>`):a`<div class="card empty">Aucun incident ouvert. Bon service !</div>`}
        ${s.resolved.length>0&&a`<div class="sec">Résolus récemment</div><div class="card flush">${s.resolved.slice(0,3).map(i)}</div>`}`:s.resolved.length?a`<div class="card flush">${s.resolved.map(i)}</div>`:a`<div class="card empty">Aucun incident résolu ces 12 dernières heures.</div>`}
      <div class="note"><${m} n="info" s=${16} />Un incident encore ouvert à la fin du service passe tout seul dans la passation.</div>`:n?a`<${H} error=${n} reload=${l} />`:a`<${T} />`}`}function Ua({id:e}){let t=k.me,{data:s,error:n,reload:l}=M(`/incidents/${e}`),[i,d]=x(""),[c,r]=S();if(!s)return n?a`<${H} error=${n} reload=${l} />`:a`<${T} />`;let p=s.status==="ouvert",o=async()=>{if(!i.trim())return Se("/incidents");await r(()=>w(`/incidents/${e}/note`,{text:i}),"Note ajout\xE9e")&&(d(""),l())},g=async()=>{if(!i.trim())return R("Ajoutez une note de r\xE9solution",!0);await r(()=>w(`/incidents/${e}/resolve`,{resolution:i}),"Incident r\xE9solu")&&Se("/incidents")};return a`<div class="app nonav" style="padding:0">
    <div class="top"><button class="iconbtn" aria-label="Retour" onClick=${()=>Se("/incidents")}><${m} n="back" /></button><div class="grow"></div>
      <span class="badge ${p?"redfill":"green"}" style="font-size:13px;padding:6px 12px">${p?s.urgent?"URGENT \xB7 OUVERT":"OUVERT":"R\xC9SOLU"}</span></div>
    <div class="s" style="display:flex;gap:6px;align-items:center;font-weight:600;color:var(--muted)"><${m} n=${oe[s.category].icon} s=${16} />${s.category}</div>
    <h1 class="sm" style="margin-bottom:14px">${s.title}</h1>
    ${s.photo_file&&a`<div style="margin-bottom:12px"><${Js} id=${s.photo_file} /></div>`}
    ${s.description&&a`<div class="card">${s.description}</div>`}
    <div class="card"><div class="sec" style="margin-top:0">Suivi</div>
      ${s.events.map($=>a`<div style="display:flex;gap:14px;margin:6px 0"><b style="width:46px;flex:none">${C($.at)}</b><span>${$.text}</span></div>`)}</div>
    ${p&&(t.member.role!=="extra"||fe(t))&&a`<div class="card"><div class="sec" style="margin-top:0">Note de résolution</div>
      <${J} value=${i} onChange=${d} options=${Zs} />
      <textarea class="input" style="margin-top:12px" placeholder="Ce qui a été fait…" value=${i} onInput=${$=>d($.target.value)} /></div>
      <${Q}><div class="split" style="gap:10px"><button class="btn big" style="flex:.8" disabled=${c} onClick=${o}>Garder ouvert</button>
        <button class="btn big green" disabled=${c} onClick=${g}><${m} n="check" />Résolu</button></div><//>`}
  </div>`}function Wa(){let e=k.me,{data:t,loading:s,error:n,reload:l}=M("/handover/latest"),[i,d]=S();if(n)return a`<${H} error=${n} reload=${l} />`;if(s&&!t)return a`<${T} />`;let c=F(e)&&a`<a class="btn dark small" href="#/passation/rediger"><${m} n="plus" s=${18} />Rédiger</a>`;if(!t)return a`<${I} title="Passation" right=${c} /><div class="card empty">Aucune passation publiée pour l'instant.</div>`;let r=Ae.filter($=>t.sections[$]?.trim()),p=Ae.filter($=>!t.sections[$]?.trim()),o=t.reads.filter($=>$.member_id!==e.member.id),g=async()=>{await d(()=>w(`/handover/${t.id}/read`),"Lecture confirm\xE9e")&&l()};return a`
    <div class="top"><div class="grow"><div class="sub">Du ${t.service_name.toLowerCase()} · par ${t.author}, ${C(t.published_at)}</div><h1>Passation</h1></div>
      <div style="display:flex;gap:8px;align-items:center"><span class="badge ${t.read?"green":"amber"}">${t.read?"Lue":"Non lue"}</span>${c}</div></div>
    ${t.auto.length>0&&a`<div class="sec">Reste à régler</div>
      ${t.auto.map($=>$.type==="incident"?a`<a class="card ${$.resolved?"":"redbg"}" href=${`#/incidents/${$.id}`} style="display:flex;gap:12px;text-decoration:none;${$.resolved?"opacity:.6":""}">
            <span style=${$.resolved?"color:var(--green)":""}><${m} n=${$.resolved?"check":"alert"} s=${26} /></span>
            <div><div class="t">${$.title}</div><div class="s ${$.resolved?"green":"red"}">${$.resolved?"R\xE9gl\xE9 depuis":`${$.sub}${$.last&&!$.last.startsWith("Signal\xE9")?` \xB7 ${$.last.replace(/^Note : /,"")}`:""}`}</div></div></a>`:a`<div class="card" style="display:flex;gap:12px;align-items:center"><span style="width:22px;height:22px;border:2px solid var(--muted);border-radius:5px;flex:none"></span>
            <div><div class="t">${$.title}</div><div class="s">${$.sub}</div></div></div>`)}`}
    <div class="sec">Notes du manager</div>
    <div class="card flush">
      ${r.map($=>a`<div class="kv"><b>${$}</b><span style="white-space:pre-wrap">${t.sections[$]}</span></div>`)}
      ${p.length>0&&a`<div class="kv"><b style="color:var(--muted)">${p.join(", ")}</b><span class="sub" style="font-size:15px">Rien à signaler</span></div>`}
    </div>
    ${t.read?a`<div class="card greenbg" style="text-align:center;font-weight:700">Lu à ${C(t.reads.find($=>$.member_id===e.member.id).at)}</div>`:a`<button class="btn block big green" style="margin-top:8px" disabled=${i} onClick=${g}><${m} n="check" w=${3} />J'ai lu</button>`}
    ${o.length>0&&a`<div class="s" style="text-align:center;margin-top:8px">Déjà lu par ${o.map($=>`${$.name} (${C($.at)})`).join(", ").replace(/, ([^,]*)$/," et $1")}</div>`}`}function Ga(){let e=k.me,{data:t,error:s,reload:n}=M("/handover/draft"),[l,i]=x(null),[d,c]=x("Divers"),[r,p]=S(),o=Be({});if(j(()=>{t&&!l&&i(Object.fromEntries(Ae.map(b=>[b,t.sections[b]||""])))},[t]),!t||!l)return s?a`<${H} error=${s} reload=${n} />`:a`<${T} />`;let g=()=>G("/handover/draft",{method:"PUT",body:{sections:l}}).catch(()=>{}),$=b=>{let v=l[d];i({...l,[d]:(v?v.trimEnd()+`
`:"")+b}),setTimeout(()=>o.current[d]?.focus(),0)},u=async()=>{await p(()=>w("/handover/publish",{sections:l}),"Passation publi\xE9e, l'\xE9quipe est pr\xE9venue")&&A("/passation")};return a`<div class="app nonav" style="padding:0">
    <${I} backTo="/passation" title="Passation" sub=${`${qe(t.service.name.toLowerCase())} \u2192 ${t.next_name.toLowerCase()} \xB7 par ${e.member.name}`}
      right=${a`<span class="badge ${t.published_at?"green":"amber"}" style="font-size:13px;padding:6px 10px">${t.published_at?"Publi\xE9e":"Brouillon"}</span>`} />
    <div class="card"><div class="sec" style="margin-top:0">Repris automatiquement</div>
      ${t.auto.length?t.auto.map(b=>a`<div style="display:flex;gap:12px;align-items:center;margin:10px 0">
        <div class="tile ${b.type==="incident"?"red":""}" style="width:36px;height:36px"><${m} n=${b.type==="incident"?"alert":"tasks"} s=${18} /></div>
        <div><div class="t" style="font-size:15px">${b.title}</div><div class="s">${b.sub}</div></div></div>`):a`<div class="s">Aucun incident ouvert ni tâche en suspens.</div>`}</div>
    <div class="card flush">${Ae.map(b=>a`<div class="kv" style="align-items:center"><b>${b}</b>
      <textarea ref=${v=>{o.current[b]=v}} rows="1" placeholder="+ Ajouter" value=${l[b]} onFocus=${()=>c(b)} onBlur=${g}
        onInput=${v=>{i({...l,[b]:v.target.value}),v.target.style.height="auto",v.target.style.height=v.target.scrollHeight+"px"}} /></div>`)}</div>
    <div style="font-weight:600;color:var(--muted);margin:16px 2px 8px">Phrases prêtes <span class="s">(ajoutées dans « ${d} »)</span></div>
    <div class="chips">${ea.map(b=>a`<button class="chip" onMouseDown=${v=>v.preventDefault()} onClick=${()=>$(b)}>${b.replace(/ : $/,"")}</button>`)}</div>
    <${Q} hint="Chacun confirme sa lecture : « lu par Karim, 9h12 »"><button class="btn block big dark" disabled=${r} onClick=${u}>${t.published_at?"Republier":"Publier"} pour l'équipe du ${t.next_name.toLowerCase()}</button><//>
  </div>`}function Ja(){let e=k.me,t=F(e),{data:s,error:n,reload:l}=M("/infos"),[i,d]=x("plat"),[c,r]=x(""),[p,o]=S(),g=async()=>{await o(()=>w("/infos",{kind:i,text:c}),"Info publi\xE9e")&&(r(""),l())},$=async u=>{await o(()=>G(`/infos/${u}`,{method:"DELETE"}),"Info retir\xE9e")&&l()};return a`<${I} backTo="/" title="Infos du jour" sub=${`${qe(Te(Date.now()))} \xB7 expirent \xE0 minuit`} />
    ${t&&a`
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">${Object.entries(ve).map(([u,b])=>a`<button class="cat ${i===u?"on":""}" style="padding:10px 2px;font-size:13px" aria-pressed=${i===u} onClick=${()=>d(u)}><${m} n=${b.icon} />${b.l.split(" ")[0]}</button>`)}</div>
      <label class="lbl">Message</label>
      <textarea class="input" style=${c?"border:2px solid var(--ink)":""} maxlength="200" placeholder="Table 7 : allergie aux fruits à coque" value=${c} onInput=${u=>r(u.target.value)} />
      <button class="btn block big brand" style="margin-top:12px" disabled=${p||!c.trim()} onClick=${g}>Publier pour l'équipe</button>`}
    <div class="sec">Publiées aujourd'hui</div>
    ${s?s.length?a`<div class="card flush">${s.map(u=>a`<div class="row">
      <span class="badge ${ve[u.kind].badge}" style="min-width:64px;justify-content:center">${ve[u.kind].l.split(" ")[0]}</span>
      <div class="grow"><div class="t n">${u.text}</div><div class="s">${C(u.created_at)} · lu par ${u.reads} sur ${u.staff}</div></div>
      ${t&&a`<button class="iconbtn" style="border:0;width:40px;height:40px" aria-label="Retirer" onClick=${()=>$(u.id)}><${m} n="trash" s=${18} /></button>`}</div>`)}</div>`:a`<div class="card empty">Aucune info aujourd'hui.</div>`:n?a`<${H} error=${n} />`:a`<${T} />`}`}function Qa(){let[e,t]=x("all"),[s,n]=x(7),{data:l,error:i,reload:d}=M(`/history?type=${e}&days=${s}`),c=[];for(let p of l||[]){let o=new Date(p.at).toDateString();c.at(-1)?.k!==o&&c.push({k:o,at:p.at,items:[]}),c.at(-1).items.push(p)}let r=p=>{let o=Math.round((new Date().setHours(0,0,0,0)-new Date(p).setHours(0,0,0,0))/864e5);return`${o===0?"Aujourd'hui \xB7 ":o===1?"Hier \xB7 ":""}${Te(p)}`};return a`<${I} backTo="/menu" title="Historique" right=${a`<button class="btn small" onClick=${()=>n(s===7?30:s===30?90:7)}><${m} n="calendar" s=${18} />${s} jours</button>`} />
    <${J} scroll value=${e} onChange=${t} options=${[{v:"all",l:"Tout"},{v:"incidents",l:"Incidents"},{v:"tasks",l:"T\xE2ches"},{v:"handovers",l:"Passations"},{v:"readings",l:"Relev\xE9s"}]} />
    ${l?c.length?c.map(p=>a`<div class="sec">${r(p.at)}</div><div class="card flush">${p.items.map(o=>{let[g,$,u]=ta[o.type];return a`<div class="row"><div class="tile ${o.ok===!1?u:$}"><${m} n=${g} /></div>
        <div class="grow"><div class="t">${o.title}</div><div class="s">${o.sub} · ${C(o.at)}</div></div></div>`})}</div>`):a`<div class="card empty" style="margin-top:14px">Rien sur cette période.</div>`:i?a`<${H} error=${i} reload=${d} />`:a`<${T} />`}`}var je,Ks,zt,Ys,Xs,Zs,Ae,ea,ta;je=e=>`Service du ${e.name.toLowerCase()}`,Ks=e=>e.member.post?`Moi + ${e.member.post.split(",")[0]}`:"Moi";zt=["L","M","M","J","V","S","D"];Ys={Client:["Plat renvoy\xE9","Client m\xE9content","Attente trop longue","Erreur de commande"],Cuisine:["Produit manquant","Mat\xE9riel en panne","Retard en cuisine","Br\xFBlure ou coupure"],Bar:["Plus de gla\xE7ons","F\xFBt vide","Machine \xE0 caf\xE9 en panne","Casse de verres"],Technique:["Frigo hors temp\xE9rature","Machine en panne","Fuite d'eau","Coupure \xE9lectrique"],S\u00E9curit\u00E9:["Verre cass\xE9","Sol glissant","Client agressif","Personne bless\xE9e"]},Xs={Client:"var(--blue)",Cuisine:"var(--green)",Bar:"var(--brand)",Technique:"var(--ink)",S\u00E9curit\u00E9:"var(--red)"};Zs=["Technicien appel\xE9","R\xE9par\xE9","Produits jet\xE9s","Client satisfait","Remplac\xE9"];Ae=["Clients","Stock","Technique","R\xE9servations","Divers"];ea=["RAS","\xC0 commander : ","Client \xE0 rappeler : ","R\xE9parateur pr\xE9vu : "];ta={incident:["alert","green","redl"],handover:["swap","brand","brand"],readings:["thermo","blue","redl"],reception:["box","green","redl"],tasks:["tasks","","amber"]};function Ka(){let[e,t]=x("temp"),{data:s,error:n,reload:l}=M("/hygiene",{poll:3e4}),[i,d]=S(),[c,r]=x(null),[p,o]=x(null),g=F(k.me);if(!s)return te(s,n,l);let $=async()=>{let u=await d(()=>w("/readings",{equipment_id:c.e.id,value:c.v}));u&&(R(u.out?"Hors limites : incident urgent cr\xE9\xE9, manager pr\xE9venu":"Relev\xE9 enregistr\xE9",u.out),r(null),l())};return a`
    <${I} title="Hygiène" kicker=${`HACCP \xB7 service du ${s.service.name.toLowerCase()}`}
      right=${["owner","manager","hr"].includes(k.me.member.role)&&a`<a class="btn small" href="/print/haccp" target="_blank" rel="noopener"><${m} n="download" s=${18} />PDF</a>`} />
    <${X} value=${e} onChange=${t} options=${[{v:"temp",l:`Temp\xE9ratures ${s.done}/${s.equipment.length}`},{v:"recep",l:"R\xE9ception"},{v:"clean",l:"Nettoyage"}]} />
    ${e==="temp"&&a`
      <div class="card flush">${s.equipment.map(u=>{let b=u.reading;return a`<button class="row" style="width:100%;text-align:left;background:none;border-left:0;border-right:0;border-top:0;cursor:pointer" onClick=${()=>r({e:u,v:b?.value??u.last??Math.round((u.min+u.max)/2)})}>
          <div class="tile ${b?b.out_of_range?"red":"green":"dark"}"><${m} n="thermo" /></div>
          <div class="grow"><div class="t">${u.name}</div><div class="s">Entre ${ue(u.min)} et ${ue(u.max)}</div></div>
          ${b?a`<div style="text-align:right"><b class=${b.out_of_range?"red":""}>${ue(b.value)}</b><div class="s">${b.name} · ${C(b.at)}</div></div>`:a`<span class="badge amber">À relever</span>`}
        </button>`})}${!s.equipment.length&&a`<div class="empty" style="padding:16px">Aucun équipement.</div>`}</div>
      ${g&&a`<button class="btn dashed block" onClick=${()=>o({name:"",min:0,max:4})}><${m} n="plus" />Ajouter un équipement</button>`}`}
    ${e==="recep"&&a`
      <a class="btn brand block big" href="#/reception"><${m} n="box" />Nouvelle réception</a>
      <div class="sec">Aujourd'hui · ${s.receptions.length}</div>
      ${s.receptions.length?a`<div class="card flush">${s.receptions.map(u=>a`<div class="row">
        <div class="tile ${u.conform?"green":"red"}"><${m} n="box" /></div>
        <div class="grow"><div class="t">${u.supplier}</div><div class="s">${ue(u.temp)}${u.lot?` \xB7 lot ${u.lot}`:""} · ${u.name} · ${C(u.at)}</div></div>
        <span class="badge ${u.conform?"green":"red"}">${u.conform?"Conforme":"Refus\xE9e"}</span></div>`)}</div>`:a`<div class="card empty">Aucune livraison enregistrée aujourd'hui.</div>`}`}
    ${e==="clean"&&a`
      ${s.cleaning.length?a`<div class="card flush">${s.cleaning.map(u=>a`<a class="row" href=${`#/checklist/${u.id}`}>
        <div class="tile ${u.done===u.total?"green":"dark"}"><${m} n="list" /></div>
        <div class="grow"><div class="t">${u.title}</div><div class="s">${u.done} / ${u.total} faits</div></div><${m} n="chev" /></a>`)}</div>`:a`<div class="card empty">Pas de plan de nettoyage sur ce service.${g&&a` <a class="link" href="#/modeles">Créer une checklist « Nettoyage »</a>`}</div>`}`}

    ${c&&a`<${Z} onClose=${()=>r(null)}>
      <h3>${c.e.name}</h3><div class="s">Limites : ${ue(c.e.min)} à ${ue(c.e.max)}</div>
      <div class="stepper" style="margin:18px 0">
        <button aria-label="Moins 0,5 degré" onClick=${()=>r({...c,v:Math.round((c.v-.5)*10)/10})}>−</button>
        <div class="val ${c.v<c.e.min||c.v>c.e.max?"red":""}">${String(c.v).replace(".",",")}<small> °C</small></div>
        <button aria-label="Plus 0,5 degré" onClick=${()=>r({...c,v:Math.round((c.v+.5)*10)/10})}>+</button>
      </div>
      ${(c.v<c.e.min||c.v>c.e.max)&&a`<div class="note red" style="margin-bottom:12px">Hors limites : un incident urgent sera créé et le manager prévenu.</div>`}
      <button class="btn brand block big" disabled=${i} onClick=${$}>Enregistrer le relevé</button>
      ${g&&a`<button class="btn block redo" style="margin-top:10px" onClick=${async()=>{confirm("Retirer cet \xE9quipement ?")&&await d(()=>G(`/equipment/${c.e.id}`,{method:"DELETE"}))&&(r(null),l())}}>Retirer l'équipement</button>`}
    <//>`}
    ${p&&a`<${Z} onClose=${()=>o(null)}>
      <h3>Nouvel équipement</h3>
      <label class="lbl">Nom</label><input class="input" value=${p.name} placeholder="Frigo bar" onInput=${u=>o({...p,name:u.target.value})} />
      <div class="split"><div><label class="lbl">Min °C</label><input class="input" type="number" step="0.5" value=${p.min} onInput=${u=>o({...p,min:u.target.value})} /></div>
        <div><label class="lbl">Max °C</label><input class="input" type="number" step="0.5" value=${p.max} onInput=${u=>o({...p,max:u.target.value})} /></div></div>
      <button class="btn brand block" style="margin-top:16px" disabled=${i} onClick=${async()=>{await d(()=>w("/equipment",p),"\xC9quipement ajout\xE9")&&(o(null),l())}}>Ajouter</button>
    <//>`}`}function Ya(){let{data:e}=M("/hygiene"),[t,s]=x({supplier:"",temp:3,lot:"",conform:!0,photo:null}),[n,l]=S(),i=d=>c=>s({...t,[d]:c});return a`<div class="app nonav" style="padding:0">
    <${I} close title="Réception marchandises" />
    <label class="lbl">Fournisseur</label>
    ${e?.suppliers?.length>0&&a`<${J} scroll options=${e.suppliers} value=${t.supplier} onChange=${i("supplier")} />`}
    <input class="input" style="margin-top:8px" placeholder="Autre fournisseur" value=${t.supplier} onInput=${d=>i("supplier")(d.target.value)} />
    <label class="lbl">Température à cœur</label>
    <div class="stepper"><button aria-label="Moins" onClick=${()=>i("temp")(Math.round((t.temp-.5)*10)/10)}>−</button>
      <div class="val">${String(t.temp).replace(".",",")}<small> °C</small></div>
      <button aria-label="Plus" onClick=${()=>i("temp")(Math.round((t.temp+.5)*10)/10)}>+</button></div>
    <label class="lbl">N° de lot (facultatif)</label>
    <input class="input" value=${t.lot} onInput=${d=>i("lot")(d.target.value)} />
    <label class="lbl">Conformité</label>
    <div class="split"><button class="btn ${t.conform?"green":""}" onClick=${()=>i("conform")(!0)}>Conforme</button>
      <button class="btn ${t.conform?"":"redfill"}" onClick=${()=>i("conform")(!1)}>Refusée</button></div>
    <label class="lbl">Bon de livraison</label>
    <${Us} value=${t.photo} onChange=${i("photo")} label="Photo du bon" />
    <${Q}><button class="btn brand block big" disabled=${n||!t.supplier.trim()} onClick=${async()=>{await l(()=>w("/receptions",t),"R\xE9ception enregistr\xE9e")&&A("/hygiene")}}>Enregistrer</button><//>
  </div>`}function Xa(){let{data:e,error:t,reload:s}=M("/punches/pending",{poll:2e4}),[n,l]=S(),[i,d]=x(null);if(!e)return te(e,t,s);let c=async()=>{let r=St(i.p.in_at,i.in);await l(()=>w(`/punches/${i.p.id}/correct`,{in_at:r,out_at:St(i.p.in_at,i.out,r),break_min:Number(i.br),reason:i.reason}),"Corrig\xE9 et valid\xE9")&&(d(null),s())};return a`<div class="app nonav" style="padding:0">
    <${I} backTo="/" title="Dépointages à valider" sub=${`${e.length} en attente`} right=${a`<a class="link" href="#/heures">Heures</a>`} />
    ${!e.length&&a`<div class="card empty">Tout est validé.</div>`}
    ${e.map(r=>a`<div class="card">
      <div style="display:flex;gap:12px;align-items:center"><${O} name=${r.name} small />
        <div class="grow"><div class="t">${r.name}</div><div class="s">${r.post||""} · ${W(r.in_at)}</div></div><b>${V(r.duration)}</b></div>
      <div class="s" style="margin:10px 0">${C(r.in_at)} → ${C(r.out_at)} · pause ${r.break_min} min · ${r.source}</div>
      <div style="display:flex;gap:8px;margin-bottom:10px">${[r.photo_in,r.photo_out].filter(Boolean).map(p=>a`<a href=${`/api/files/${p}`} target="_blank" rel="noopener"><img src=${`/api/files/${p}`} alt="Photo de pointage" style="width:64px;height:64px;object-fit:cover;border-radius:10px" /></a>`)}</div>
      <div class="split"><button class="btn small" onClick=${()=>d({p:r,in:Dt(r.in_at),out:Dt(r.out_at),br:r.break_min,reason:""})}>Corriger</button>
        <button class="btn small green" disabled=${n} onClick=${async()=>{await l(()=>w(`/punches/${r.id}/validate`))&&s()}}><${m} n="check" s=${18} />Valider</button></div>
    </div>`)}
    ${e.length>1&&a`<${Q}><button class="btn dark block big" disabled=${n} onClick=${async()=>{await l(()=>w("/punches/validate-all"),"Tout est valid\xE9")&&s()}}>Tout valider (${e.length})</button><//>`}
    ${i&&a`<${Z} onClose=${()=>d(null)}>
      <h3>Corriger · ${i.p.name}</h3>
      <div class="split"><div><label class="lbl">Arrivée</label><input class="input" type="time" value=${i.in} onInput=${r=>d({...i,in:r.target.value})} /></div>
        <div><label class="lbl">Départ</label><input class="input" type="time" value=${i.out} onInput=${r=>d({...i,out:r.target.value})} /></div></div>
      <label class="lbl">Pause (minutes)</label><input class="input" type="number" min="0" value=${i.br} onInput=${r=>d({...i,br:r.target.value})} />
      <label class="lbl">Motif (obligatoire, tracé)</label>
      <${J} options=${["Pause","Oubli de pointage","D\xE9part anticip\xE9"]} value=${i.reason} onChange=${r=>d({...i,reason:r})} />
      <input class="input" style="margin-top:8px" placeholder="Autre motif" value=${i.reason} onInput=${r=>d({...i,reason:r.target.value})} />
      <button class="btn brand block" style="margin-top:16px" disabled=${n||!i.reason.trim()} onClick=${c}>Corriger et valider</button>
    <//>`}
  </div>`}function Za(){let e=k.me,{data:t,error:s,reload:n}=M("/team",{poll:3e4}),[l,i]=x(F(e)&&K().get("inviter")?{role:"employee",post:(e.est.settings.posts||["Salle"])[0]}:null),[d,c]=x(Le),[r,p]=x(null),[o,g]=S(),$=e.est.settings.posts||["Bar","Salle","Cuisine","Plonge"],u=e.member.role==="owner",b=F(e),{data:v}=M(b?"/overtime":null),h=Object.fromEntries((v?.rows||[]).map(f=>[f.member_id,f]));if(!t)return te(t,s,n);let _=u?["employee","extra","manager","hr","owner"]:["employee","extra"],E=async f=>{let D=await g(()=>w("/team/invite",{role:l.role,post:l.post,...f?f.includes("@")?{email:f}:{phone:f}:{}}),f?"Invitation envoy\xE9e":null);D&&i({...l,...D})},L=async()=>{let f={post:r.post,role:r.role,favorite:r.favorite,weekly_hours:r.role==="extra"||r.weekly_hours===""||r.weekly_hours==null?null:Number(r.weekly_hours)};if(r.pin){if(!/^\d{4}$/.test(r.pin))return R("Le PIN fait 4 chiffres",!0);f.pin=r.pin}await g(()=>G(`/team/${r.id}`,{method:"PATCH",body:f}),"Enregistr\xE9")&&(p(null),n())},y=t.filter(f=>f.active);return a`
    <${I} title="Équipe" backTo="/menu" sub=${`Pr\xE9sents : ${y.filter(f=>f.status!=="off").length} sur ${y.length}`}
      right=${b&&a`<button class="iconbtn dark" aria-label="Inviter" onClick=${()=>i({role:"employee",post:$[0]})}><${m} n="userplus" /></button>`} />
    <div class="card flush">${t.map(f=>a`<button class="row" style="width:100%;text-align:left;background:none;border-left:0;border-right:0;border-top:0;cursor:pointer;${f.active?"":"opacity:.5"}"
      onClick=${()=>b&&p({...f,pin:"",favorite:!!f.favorite,weekly_hours:f.weekly_hours??""})}>
      <${O} name=${f.name} small grey=${f.status==="off"} />
      <div class="grow"><div class="t">${f.name||f.phone}${f.favorite?" \u2605":""}</div><div class="s">${Y[f.role]}${f.post?` \xB7 ${f.post}`:""}${f.has_pin?"":" \xB7 sans PIN"}${f.active?"":" \xB7 retir\xE9"}</div></div>
      <span style="display:flex;flex-direction:column;gap:4px;align-items:flex-end"><span class="badge ${Re[f.status][0]}">${Re[f.status][1]}</span><${Ce} row=${h[f.id]} short /></span></button>`)}</div>

    ${l&&a`<${Z} onClose=${()=>i(null)}>
      <h3>Inviter dans l'équipe</h3>
      <label class="lbl">Rôle</label><${J} options=${_.map(f=>({v:f,l:Y[f]}))} value=${l.role} onChange=${f=>i({role:f,post:l.post})} />
      <label class="lbl">Poste</label><${J} options=${$} value=${l.post} onChange=${f=>i({role:l.role,post:f})} />
      ${l.link?a`<div style="display:flex;gap:14px;align-items:center;margin-top:16px"><div class="qr" dangerouslySetInnerHTML=${{__html:l.qr}}></div>
          <div class="s">Faites scanner ce QR code, ou partagez le lien.</div></div>
        <button class="btn block" style="margin-top:12px" onClick=${()=>navigator.share?navigator.share({title:"Rushly",url:l.link}).catch(()=>{}):navigator.clipboard.writeText(l.link).then(()=>R("Lien copi\xE9"))}><${m} n="copy" s=${18} />Partager le lien</button>
        ${e.login==="email"?a`<label class="lbl">Ou par e-mail</label><input class="input" type="email" aria-label="Adresse e-mail" placeholder="prenom@exemple.ch" value=${l.phone||""} onInput=${f=>i({...l,phone:f.target.value})} />
          <button class="btn dark block" style="margin-top:8px" disabled=${o||!rt(l.phone||"")} onClick=${()=>E(He(l.phone))}><${m} n="send" s=${18} />Envoyer l'invitation</button>`:a`<label class="lbl">Ou par SMS</label>
        <${lt} value=${l.phone||""} onChange=${f=>i({...l,phone:f})} country=${d} onCountry=${c} />
          <button class="btn dark block" style="margin-top:8px" disabled=${o||!it(ze(d,l.phone||""))} onClick=${()=>E(ze(d,l.phone))}><${m} n="send" s=${18} />Envoyer l'invitation</button>`}`:a`<button class="btn brand block" style="margin-top:16px" disabled=${o} onClick=${()=>E()}>Créer le lien d'invitation</button>`}
    <//>`}

    ${r&&a`<${Z} onClose=${()=>p(null)}>
      <h3>${r.name}</h3><div class="s">${r.phone}</div>
      ${u&&r.id!==e.member.id&&a`<label class="lbl">Rôle</label><${J} options=${_.map(f=>({v:f,l:Y[f]}))} value=${r.role} onChange=${f=>p({...r,role:f})} />`}
      <label class="lbl">Poste</label><${J} options=${["",...$].map(f=>({v:f,l:f||"Aucun"}))} value=${r.post} onChange=${f=>p({...r,post:f})} />
      ${r.role!=="extra"&&a`<label class="lbl">Contrat (heures par semaine)</label>
      <input class="input" type="number" min="0" max="60" step="0.5" placeholder=${`${e.est.settings.contract_hours??35} (par d\xE9faut)`} value=${r.weekly_hours} onInput=${f=>p({...r,weekly_hours:f.target.value})} />
      ${h[r.id]&&a`<div class="s" style="margin-top:6px">Ce mois : ${V(h[r.id].worked_ms)} travaillées · <${Ce} row=${h[r.id]} /></div>`}`}
      <label class="lbl">Nouveau code PIN (tablette)</label>
      <input class="input" inputmode="numeric" maxlength="4" placeholder=${r.has_pin?"\u2022\u2022\u2022\u2022 (inchang\xE9)":"4 chiffres"} value=${r.pin} onInput=${f=>p({...r,pin:f.target.value.replace(/\D/g,"")})} />
      ${r.role==="extra"&&a`<label class="switch" style="padding:14px 0"><span>Extra favori (prévenu en premier)</span><input type="checkbox" checked=${r.favorite} onChange=${f=>p({...r,favorite:f.target.checked})} /></label>`}
      <button class="btn brand block" style="margin-top:16px" disabled=${o} onClick=${L}>Enregistrer</button>
      ${r.role!=="owner"&&a`<button class="btn block redo" style="margin-top:10px" disabled=${o} onClick=${async()=>{r.active&&!confirm(`Retirer ${r.name} de l'\xE9quipe ? Son historique est conserv\xE9.`)||await g(()=>G(`/team/${r.id}`,{method:"PATCH",body:{active:!r.active}}))&&(p(null),n())}}>${r.active?"Retirer de l'\xE9quipe":"R\xE9int\xE9grer dans l'\xE9quipe"}</button>`}
    <//>`}`}async function en(){try{let e=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:480}}),t=document.createElement("video");t.srcObject=e,t.muted=!0,t.playsInline=!0,await t.play(),await new Promise(n=>setTimeout(n,400));let s=document.createElement("canvas");return s.width=t.videoWidth,s.height=t.videoHeight,s.getContext("2d").drawImage(t,0,0),e.getTracks().forEach(n=>n.stop()),s.toDataURL("image/jpeg",.7)}catch{return}}function ws(){let{data:e,reload:t}=M("/tablet/board",{poll:15e3}),[s,n]=x(Date.now()),[l,i]=x(null),[d,c]=x(""),[r,p]=x(!1),[o,g]=S(),$=k.me.est;j(()=>{let y=setInterval(()=>n(Date.now()),1e4);return()=>clearInterval(y)},[]);let u=()=>{i(null),c("")};j(()=>{if(!l)return;let y=setTimeout(u,45e3);return()=>clearTimeout(y)},[l,d]);let b=y=>c(f=>y==="<"?f.slice(0,-1):f.length<4?f+y:f),v=async y=>{let f=y==="break"?void 0:await en(),D=await g(()=>w("/punch",{member_id:l.id,pin:d,action:y,photo:f}));D?(R(D.message),u(),t()):c("")},h=async y=>{let f=await g(()=>w("/tablet/actor",{member_id:l.id,pin:d}));if(!f)return c("");re({actor:{token:f.actor,name:l.name,until:Date.now()+5*6e4}}),u(),A(y)},_=async()=>{await g(()=>w("/tablet/exit",{member_id:l.id,pin:d}))?(re({actor:null}),location.hash="#/",location.reload()):c("")},E=(e||[]).filter(y=>!r||["owner","manager"].includes(y.role)),L=new Date(s);return a`<div class="tablet" style="padding:24px">
    <div>
      <div class="kicker">${$.name} · ${Te(s)}</div>
      <div class="clock">${String(L.getHours()).padStart(2,"0")}:${String(L.getMinutes()).padStart(2,"0")}</div>
      <div class="s" style="margin-bottom:18px">${r?"Un manager tape son code pour quitter le mode tablette":"Touchez votre nom puis tapez votre code"}</div>
      ${E.map(y=>a`<button class="person ${l?.id===y.id?"on":""}" onClick=${()=>{i(y),c("")}}>
        <${O} name=${y.name} small grey=${y.status==="off"} />
        <div class="grow"><div class="t">${y.name}</div><div class="s">${y.post||Y[y.role]}</div></div>
        <span class="badge ${Re[y.status][0]}">${y.status==="off"?"Absent":`${Re[y.status][1]} \xB7 ${C(y.since)}`}</span></button>`)}
      <button class="link" style="margin-top:12px;background:none;border:0;cursor:pointer" onClick=${()=>{p(!r),u()}}>${r?"Annuler":"Quitter le mode tablette"}</button>
    </div>
    <div class="card" style="align-self:start">
      ${l?a`
        <h3 style="text-align:center">${l.name}</h3>
        <div class="pins" aria-label=${`${d.length} chiffres saisis`}>${[0,1,2,3].map(y=>a`<i class=${y<d.length?"on":""}></i>`)}</div>
        ${d.length<4?a`<div class="pad">${["1","2","3","4","5","6","7","8","9","C","0","<"].map(y=>a`<button class=${y==="C"||y==="<"?"txt":""}
            aria-label=${y==="<"?"Effacer":y==="C"?"Annuler":y} onClick=${()=>y==="C"?u():b(y)}>${y==="<"?"\u232B":y==="C"?"Annuler":y}</button>`)}</div>`:r?a`<button class="btn dark block big" disabled=${o} onClick=${_}>Quitter le mode tablette</button>`:a`<div style="display:grid;gap:10px">
          ${l.status==="off"&&a`<button class="btn green block big" disabled=${o} onClick=${()=>v("in")}>Arrivée</button>`}
          ${l.status!=="off"&&a`<button class="btn block big" disabled=${o} onClick=${()=>v("break")}>${l.status==="pause"?"Fin de pause":"Pause"}</button>
            <button class="btn dark block big" disabled=${o} onClick=${()=>v("out")}>Départ</button>`}
          <div class="split"><button class="btn" disabled=${o} onClick=${()=>h("/taches")}><${m} n="tasks" />Tâches</button>
            <button class="btn brand" disabled=${o} onClick=${()=>h("/signaler")}><${m} n="alert" />Signaler</button></div>
          <button class="btn small" onClick=${u}>Annuler</button></div>`}`:a`<div class="empty" style="padding:40px 0"><${m} n="tablet" s=${40} /><p>Choisissez votre nom</p></div>`}
    </div>
  </div>`}function Cs(){let{data:e,error:t,reload:s}=M("/extras",{poll:3e4}),n=F(k.me);if(!e)return te(e,t,s);let l=e.pool.flatMap(i=>i.docs.expiring.map(d=>({...d,name:i.name,id:i.id})));return a`
    <${I} title="Extras" sub=${`${e.pool.length} dans le vivier \xB7 ${e.favorites} favori${e.favorites>1?"s":""}`}
      right=${n&&a`<a class="iconbtn" href="#/messages" aria-label="Messages"><${m} n="msg" /></a>`} />
    ${n&&a`<a class="btn brand block big" style="margin-bottom:12px" href="#/extras/dispo"><${m} n="send" />Qui est dispo ?</a>`}
    ${l.length>0&&a`<div class="card amberbg">${l.map(i=>a`<a href=${`#/extras/${i.id}`} class="t" style="display:flex;gap:8px;align-items:center;text-decoration:none;margin:4px 0;font-size:15px">
      <${m} n="excl" /> ${i.type} de ${i.name} expire le ${W(he(i.expires))}</a>`)}</div>`}
    ${e.requests.length>0&&a`<div class="sec">Demandes en cours</div><div class="card flush">${e.requests.map(i=>a`<a class="row" href=${`#/extras/demande/${i.id}`}>
      <div class="tile ${i.status==="pourvue"?"green":"brand"}"><${m} n="calendar" /></div>
      <div class="grow"><div class="t">${Ne(i)}</div><div class="s">${i.confirmed.length}/${i.count} confirmé${i.count>1?"s":""}${i.confirmed.length?` \xB7 ${i.confirmed.map(d=>d.name).join(", ")}`:""}${i.pending?` \xB7 ${i.pending} \xE0 confirmer`:""}${i.waitlist?` \xB7 ${i.waitlist} en attente`:""}${i.mode==="favorites"?" \xB7 favoris d'abord":""}</div></div>
      <${m} n="chev" /></a>`)}</div>`}
    <div class="sec">Vivier</div>
    ${e.pool.length?a`<div class="card flush">${e.pool.map(i=>a`<a class="row" href=${`#/extras/${i.id}`}>
      <${O} name=${i.name} small />
      <div class="grow"><div class="t">${i.name}${i.favorite?" \u2605":""}</div><div class="s">${i.post||"Extra"} · ${i.missions} mission${i.missions>1?"s":""}</div></div>
      ${Ht(i.docs)}</a>`)}</div>`:a`<div class="card empty">Aucun extra. Invitez-en depuis Équipe avec le rôle « Extra ».${n&&a` <a class="link" href="#/equipe">Inviter</a>`}</div>`}`}function tn(){let e=k.me.est.settings.posts||["Bar","Salle","Cuisine","Plonge"],[t,s]=x({date:z(),start:"19:00",end:"23:30",post:e[0],count:1,note:"",mode:"favorites"}),[n,l]=S(),i=c=>r=>s({...t,[c]:r}),d=k.me.est.settings.favorites_delay_min;return a`<div class="app nonav" style="padding:0">
    <${I} close backTo="/extras" title="Qui est dispo ?" />
    <label class="lbl">Quand ?</label>
    <input class="input" type="date" min=${z()} value=${t.date} onInput=${c=>i("date")(c.target.value)} />
    <div class="split" style="margin-top:8px"><input class="input" type="time" aria-label="Début" value=${t.start} onInput=${c=>i("start")(c.target.value)} />
      <input class="input" type="time" aria-label="Fin" value=${t.end} onInput=${c=>i("end")(c.target.value)} /></div>
    <label class="lbl">Poste</label><${J} options=${e} value=${t.post} onChange=${i("post")} />
    <label class="lbl">Combien ?</label>
    <div class="stepper"><button aria-label="Moins" onClick=${()=>i("count")(Math.max(1,t.count-1))}>−</button><div class="val">${t.count}</div><button aria-label="Plus" onClick=${()=>i("count")(t.count+1)}>+</button></div>
    <label class="lbl">Tarif ou note (facultatif)</label>
    <input class="input" placeholder="15 €/h, tenue noire…" value=${t.note} onInput=${c=>i("note")(c.target.value)} />
    <label class="lbl">Envoyer à</label>
    <button class="radio ${t.mode==="favorites"?"on":""}" onClick=${()=>i("mode")("favorites")}><i></i><div><b>Favoris d'abord</b><div class="s">Tout le vivier après ${d} min sans réponse</div></div></button>
    <button class="radio ${t.mode==="all"?"on":""}" onClick=${()=>i("mode")("all")}><i></i><div><b>Tout le vivier</b><div class="s">Le premier « Oui » prend la place</div></div></button>
    <${Q}><button class="btn brand block big" disabled=${n} onClick=${async()=>{let c=await l(()=>w("/dispo",t));c&&(R(`Demande envoy\xE9e \xE0 ${c.sent} extra${c.sent>1?"s":""}`),A(`/extras/demande/${c.id}`))}}><${m} n="send" />Envoyer la demande</button><//>
  </div>`}function sn({id:e}){let{data:t,error:s,reload:n}=M(`/dispo/${e}`,{poll:15e3}),[l,i]=S();if(!t)return te(t,s,n);let d=t.responses.filter(c=>c.status==="confirmed").length;return a`<div class="app nonav" style="padding:0">
    <${I} backTo="/extras" title=${Ne(t)} sub=${`${d}/${t.count} confirm\xE9${t.count>1?"s":""} \xB7 ${t.status}`} />
    ${t.note&&a`<div class="note">${t.note}</div>`}
    ${t.responses.length?a`<div class="card flush">${t.responses.map(c=>a`<div class="row">
      <${O} name=${c.name} small grey=${c.answer==="no"} />
      <div class="grow"><div class="t">${c.name}</div><div class="s">${c.answer==="yes"?"Oui":"Non"} · ${ge(c.at)}</div></div>
      ${["pending","waitlist"].includes(c.status)&&d<t.count&&t.status!=="annul\xE9e"?a`<button class="btn small green" disabled=${l} onClick=${async()=>{await i(()=>w(`/dispo/${t.id}/confirm`,{response_id:c.id}),"Mission confirm\xE9e")&&n()}}>Confirmer</button>`:a`<span class="badge ${It[c.status][0]}">${It[c.status][1]}</span>`}</div>`)}</div>`:a`<div class="card empty">Pas encore de réponse. Les extras ont reçu une notification.</div>`}
    ${t.status!=="annul\xE9e"&&a`<button class="btn block redo" style="margin-top:16px" disabled=${l} onClick=${async()=>{confirm("Annuler cette demande ? Les extras concern\xE9s seront pr\xE9venus.")&&await i(()=>w(`/dispo/${t.id}/cancel`),"Demande annul\xE9e")&&A("/extras")}}>Annuler la demande</button>`}
  </div>`}function an({id:e}){let{data:t,error:s,reload:n}=M(`/extras/${e}`),[l,i]=S(),d=F(k.me);return t?a`<div class="app nonav" style="padding:0">
    <${I} backTo="/extras" title=${t.name} sub=${`${t.post||"Extra"} \xB7 ${t.phone}`}
      right=${d&&a`<a class="iconbtn" href=${`#/messages/${t.id}`} aria-label="Écrire"><${m} n="msg" /></a>`} />
    ${d&&a`<label class="card switch" style="border-bottom:1px solid var(--line)"><span><b>Favori</b><div class="s">Prévenu en premier</div></span>
      <input type="checkbox" checked=${t.favorite} onChange=${async c=>{await i(()=>G(`/team/${t.id}`,{method:"PATCH",body:{favorite:c.target.checked}}))&&n()}} /></label>`}
    <div class="sec">Dossier · ${t.docs.count}/${t.docs.total} ${Ht(t.docs)}</div>
    ${t.docs.missing.length>0&&a`<div class="note">Manquant : ${t.docs.missing.join(", ")}</div>`}
    ${t.can_files?a`${t.docs.docs.length>0&&a`<div class="card flush">${t.docs.docs.map(c=>a`<a class="row" href=${`/api/files/${c.file_id}`} target="_blank" rel="noopener">
        <div class="tile dark"><${m} n="file" /></div><div class="grow"><div class="t">${c.label}</div><div class="s">Déposé ${W(c.uploaded_at)}${c.expires?` \xB7 expire le ${W(he(c.expires))}`:""}</div></div><${m} n="chev" /></a>`)}</div>
        <a class="btn block" href=${`/api/extras/${t.id}/zip`}><${m} n="download" />Télécharger le dossier (ZIP)</a>`}`:a`<div class="s">Les pièces du dossier sont visibles par la direction et la RH uniquement.</div>`}
    ${d&&!t.docs.complete&&a`<button class="btn block" style="margin-top:10px" disabled=${l} onClick=${()=>i(()=>w(`/extras/${t.id}/remind`),"Relance envoy\xE9e")}><${m} n="bell" />Relancer pour compléter</button>`}
    <div class="sec">Missions · ${t.missions.length}</div>
    ${t.missions.length?a`<div class="card flush">${t.missions.map(c=>a`<div class="row"><div class="grow"><div class="t">${Ne(c)}</div>
      <div class="s">${c.status==="annul\xE9e"?"Annul\xE9e":c.punches.map(r=>`${C(r.in_at)} \u2192 ${r.out_at?C(r.out_at):"\u2026"}${r.out_at?` \xB7 ${V(r.out_at-r.in_at-r.break_min*6e4)}`:""}`).join(", ")||"Pas de pointage"}</div></div></div>`)}</div>`:a`<div class="card empty">Aucune mission pour l'instant.</div>`}
  </div>`:te(t,s,n)}function nn(){let{data:e,error:t,reload:s}=M("/messages",{poll:3e4});return e?a`<div class="app nonav" style="padding:0">
    <${I} backTo="/extras" title="Messages extras" />
    <div class="card flush">${e.map(n=>a`<a class="row" href=${`#/messages/${n.thread}`}>
      ${n.thread==="pool"?a`<div class="tile brand"><${m} n="users" /></div>`:a`<${O} name=${n.name} small />`}
      <div class="grow"><div class="t">${n.name}</div><div class="s">${n.last?`${n.last.text.slice(0,60)} \xB7 ${ge(n.last.at)}`:"Aucun message"}</div></div><${m} n="chev" /></a>`)}</div>
  </div>`:te(e,t,s)}function ln({thread:e}){let t=k.me,{data:s,error:n,reload:l}=M(`/messages/${e}`,{poll:8e3}),[i,d]=x(""),[c,r]=S(),p=Be();j(()=>p.current?.scrollIntoView({block:"nearest"}),[s?.length]);let o=e!=="pool"||F(t),g=async $=>{$.preventDefault(),i.trim()&&await r(()=>w(`/messages/${e}`,{text:i}))&&(d(""),l())};return a`<div class="app nonav" style="padding:0">
    <${I} backTo=${t.member.role==="extra"?"/demandes":"/messages"} title=${e==="pool"?"Annonces du vivier":t.member.role==="extra"?t.est.name:"Conversation"} />
    ${s?s.length?s.map($=>a`<div class="msg ${$.from_id===t.member.id?"me":""}">${$.from_id!==t.member.id&&a`<div class="s"><b>${$.name}</b></div>`}${$.text}<div class="s">${ge($.at)}</div></div>`):a`<div class="card empty">Aucun message.</div>`:te(s,n,l)}
    <div ref=${p} style="scroll-margin-bottom:110px"></div>
    ${o&&a`<${Q}><form style="display:flex;gap:8px" onSubmit=${g}>
      <input class="input" aria-label="Message" placeholder=${e==="pool"?"Annonce \xE0 tout le vivier\u2026":"Votre message\u2026"} value=${i} maxlength="500" onInput=${$=>d($.target.value)} />
      <button class="btn dark" disabled=${c||!i.trim()} aria-label="Envoyer"><${m} n="send" /></button></form><//>`}
  </div>`}function Es(){let{data:e,error:t,reload:s}=M("/extra/home",{poll:2e4}),[n,l]=S();if(!e)return te(e,t,s);let i=async(c,r)=>{let p=await l(()=>w(`/dispo/${c.id}/answer`,{answer:r}));p&&(R({confirmed:"Mission confirm\xE9e !",pending:"R\xE9ponse envoy\xE9e, en attente de confirmation",waitlist:"Poste pris : vous \xEAtes en liste d'attente",declined:"R\xE9ponse envoy\xE9e"}[p.status]),s())},d=e.block_incomplete&&!e.docs.complete;return a`
    <${I} title="Demandes" backTo=${fe(k.me)?"/moi":void 0} kicker=${e.est.name} right=${a`<a class="iconbtn" href=${`#/messages/${k.me.member.id}`} aria-label="Écrire au manager"><${m} n="msg" /></a>`} />
    <${Na} punched=${e.punched} />
    <${ut} />
    ${!e.docs.complete&&a`<a class="card amberbg" href="#/documents" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <${m} n="file" /><div class="grow"><b>Dossier incomplet · ${e.docs.count}/${e.docs.total}</b><div class="s">${d?"Compl\xE9tez-le pour pouvoir accepter des missions":`Manquant : ${e.docs.missing.join(", ")}`}</div></div><${m} n="chev" /></a>`}
    ${e.requests.length?e.requests.map(c=>a`<div class="card">
      <div class="kicker">${c.post}${c.count>1?` \xB7 ${c.count} places`:""}</div>
      <h3 style="margin:4px 0">${qe(Te(he(c.date)))}</h3>
      <div class="s">${c.start} – ${c.end}${e.est.address?` \xB7 ${e.est.address}`:""}</div>
      ${c.note&&a`<div class="note" style="margin-top:10px">${c.note}</div>`}
      <div style="margin-top:14px">${c.my==="pending"?a`<span class="badge amber">En attente de confirmation</span>`:c.my==="waitlist"?a`<span class="badge">Liste d'attente</span>`:c.status==="pourvue"?a`<span class="badge">Poste pourvu</span>`:a`<div class="split"><button class="btn" disabled=${n} onClick=${()=>i(c,"no")}>Non</button>
          <button class="btn green" disabled=${n||d} onClick=${()=>i(c,"yes")}>Oui, je suis dispo</button></div>`}
      ${["pending","waitlist"].includes(c.my)&&a`<button class="link" style="background:none;border:0;margin-left:10px;cursor:pointer" onClick=${async()=>{confirm("Retirer votre r\xE9ponse ?")&&await l(()=>w(`/dispo/${c.id}/withdraw`))&&s()}}>Retirer</button>`}</div>
    </div>`):a`<div class="card empty">Aucune demande pour l'instant. Vous recevrez une notification dès qu'on a besoin de vous.</div>`}
    <a class="row card" href="#/messages/pool" style="margin-top:12px"><div class="tile brand"><${m} n="users" /></div><div class="grow"><div class="t">Annonces de l'établissement</div></div><${m} n="chev" /></a>`}function rn(){let{data:e,error:t,reload:s}=M("/extra/missions"),[n,l]=S();if(!e)return te(e,t,s);let i=z(),d=e.filter(p=>p.date>=i).reverse(),c=e.filter(p=>p.date<i),r=(p,o)=>a`<div class="row"><div class="tile ${o?"brand":"dark"}"><${m} n="calendar" /></div>
    <div class="grow"><div class="t">${Ne(p)}</div><div class="s">${p.punches.length?p.punches.map(g=>`${C(g.in_at)} \u2192 ${g.out_at?C(g.out_at):"\u2026"}${g.out_at?` \xB7 ${V(g.out_at-g.in_at-g.break_min*6e4)}${g.status==="validated"?" \xB7 valid\xE9":""}`:""}`).join(", "):o?"Confirm\xE9e":"Pas de pointage"}</div></div>
    ${o&&!p.punches.length&&a`<button class="btn small" disabled=${n} onClick=${async()=>{confirm("Vous d\xE9sister de cette mission ? Le manager sera pr\xE9venu.")&&await l(()=>w(`/dispo/${p.id}/withdraw`),"D\xE9sistement envoy\xE9")&&s()}}>Se désister</button>`}</div>`;return a`
    <${I} title="Missions" />
    <div class="sec">À venir · ${d.length}</div>
    ${d.length?a`<div class="card flush">${d.map(p=>r(p,!0))}</div>`:a`<div class="card empty">Aucune mission à venir.</div>`}
    <div class="sec">Historique · ${c.length}</div>
    ${c.length?a`<div class="card flush">${c.map(p=>r(p,!1))}</div>`:a`<div class="card empty">Pas encore de mission.</div>`}`}function on(){let{data:e,error:t,reload:s}=M("/me/documents"),[n,l]=S(),[i,d]=x(null);if(!e)return te(e,t,s);let c=o=>["identite","sejour"].includes(o),r=async(o,g)=>{let $=await Nt({accept:"image/*,application/pdf",camera:!1});$&&await l(()=>w("/me/documents",{type:o,expires:g,dataUrl:$.dataUrl,name:$.name}),"Document enregistr\xE9")&&(d(null),s())},p=Object.entries(e.types).filter(([o])=>o!=="sejour"||!e.sejour_na);return a`
    <${I} title="Mon dossier" sub=${e.complete?"Complet \xB7 r\xE9utilis\xE9 pour chaque mission":`${e.count}/${e.total} \xB7 manquant : ${e.missing.join(", ")}`} />
    <div class="card flush">${p.map(([o,g])=>{let $=e.docs.filter(b=>b.type===o),u=$.length&&$.every(b=>b.expires&&b.expires<z());return a`<div class="row"><div class="tile ${$.length&&!u?"green":"dark"}"><${m} n=${$.length&&!u?"check":"file"} /></div>
        <div class="grow"><div class="t">${g}</div>
          ${$.length?$.map(b=>a`<div class="s ${u?"red":""}"><a href=${`/api/files/${b.file_id}`} target="_blank" rel="noopener">Voir</a> · ${W(b.uploaded_at)}${b.expires?` \xB7 expire ${W(he(b.expires))}`:""}
            ${" \xB7 "}<button class="link" style="background:none;border:0;padding:0;cursor:pointer" onClick=${async()=>{confirm("Supprimer ce document ?")&&await l(()=>G(`/me/documents/${b.id}`,{method:"DELETE"}))&&s()}}>Supprimer</button></div>`):a`<div class="s">À déposer</div>`}</div>
        <button class="btn small" disabled=${n} onClick=${()=>c(o)?d({type:o,expires:""}):r(o)}>${$.length&&o!=="contrat"?"Remplacer":"Ajouter"}</button></div>`})}</div>
    <label class="card switch"><span>Je suis citoyen(ne) de l'UE (pas de titre de séjour)</span>
      <input type="checkbox" checked=${e.sejour_na} onChange=${async o=>{await l(()=>w("/me/documents/sejour",{na:o.target.checked}))&&s()}} /></label>
    <div class="s" style="margin:12px 2px">Vos documents sont chiffrés et visibles uniquement par la direction et la RH des établissements où vous travaillez. Ils sont supprimés automatiquement après ${e.retention_months} mois sans mission, et vous pouvez tout supprimer à tout moment.</div>
    ${e.docs.length>0&&a`<button class="btn block redo" disabled=${n} onClick=${async()=>{confirm("Supprimer d\xE9finitivement tout votre dossier ? Cette action est irr\xE9versible.")&&await l(()=>G("/me/documents",{method:"DELETE"}),"Dossier supprim\xE9")&&s()}}>Supprimer tout mon dossier</button>`}
    ${i&&a`<${Z} onClose=${()=>d(null)}>
      <h3>${e.types[i.type]}</h3>
      <label class="lbl">Date d'expiration</label>
      <input class="input" type="date" value=${i.expires} onInput=${o=>d({...i,expires:o.target.value})} />
      <button class="btn brand block" style="margin-top:16px" disabled=${n||!i.expires} onClick=${()=>r(i.type,i.expires)}><${m} n="camera" />Choisir le fichier</button>
    <//>`}`}var te,St,Dt,Re,Ht,Ne,It;te=(e,t,s)=>t?a`<${H} error=${t} reload=${s} />`:a`<${T} />`;St=(e,t,s)=>{let n=new Date(`${z(e)}T${t}`).getTime();return s&&n<=s&&(n+=864e5),n},Dt=e=>new Date(e).toTimeString().slice(0,5);Re={present:["green","Pr\xE9sent"],pause:["amber","En pause"],off:["","Absent"]};Ht=e=>a`<span class="badge ${e.complete?"green":"amber"}">${e.complete?"Complet":`Dossier ${e.count}/${e.total}`}</span>`,Ne=e=>`${qe(W(he(e.date)))} \xB7 ${e.start} \u2013 ${e.end} \xB7 ${e.post}`;It={confirmed:["green","Confirm\xE9"],pending:["amber","\xC0 confirmer"],waitlist:["","Liste d'attente"],declined:["red","Non"],cancelled:["","D\xE9sist\xE9"]};function sa(){let e=k.me,[t,s]=x({name:e?.user?.name||"",estName:"",address:""}),[n,l]=S(),i=d=>c=>s({...t,[d]:c.target.value});return a`<div class="app nonav">
    <${I} kicker="Bienvenue" title="Votre établissement" sub="Chaque établissement a son abonnement : −20 % à partir du 2e." />
    <label class="lbl">Votre prénom et nom</label><input class="input" value=${t.name} onInput=${i("name")} autocomplete="name" />
    <label class="lbl">Nom de l'établissement</label><input class="input strong" value=${t.estName} onInput=${i("estName")} placeholder="Le Comptoir" />
    <label class="lbl">Adresse</label><input class="input" value=${t.address} onInput=${i("address")} placeholder="12 rue de la Paix, Lyon" autocomplete="street-address" />
    <${Q} hint="Vous pourrez inviter votre équipe juste après."><button class="btn brand block big" disabled=${n||!t.name.trim()||!t.estName.trim()}
      onClick=${async()=>{await l(()=>w("/setup",t))&&(await B(),A("/"))}}>Créer mon établissement</button><//>
    ${e?.est&&a`<button class="btn block" style="margin-top:16px" onClick=${()=>A("/")}>Annuler</button>`}
  </div>`}function dn(){let e=k.me,t=Ee(e),[s,n]=S(),l=(d,c,r,p="dark")=>a`<a class="card" href=${d} style="text-decoration:none;margin:0"><div class="tile ${p}"><${m} n=${c} /></div><div class="t" style="margin-top:10px">${r}</div></a>`,i=async()=>{if(!e.member.has_pin)return R("D\xE9finissez d'abord votre code PIN dans Mon profil : il sert \xE0 quitter le mode tablette.",!0);confirm("Passer cet appareil en tablette partag\xE9e ? Votre session sera ferm\xE9e sur cet appareil.")&&await n(()=>w("/tablet/enable"))&&(location.hash="#/",location.reload())};return a`
    <${I} backTo="/" title=${e.est.name} sub=${`${Y[e.member.role]} \xB7 offre ${e.est.plan==="pro"?"Service":"Essentiel"}`} />
    <div class="grid2">
      ${t&&l("#/hygiene","thermo","Hygi\xE8ne","brand")}
      ${l("#/equipe","users","\xC9quipe","blue")}
      ${l("#/infos","info","Infos du jour","green")}
      ${l("#/modeles","list","Checklists")}
      ${l("#/depointages","clock","D\xE9pointages")}
      ${l("#/heures","calendar","Heures")}
      ${l("#/conges","sun","Cong\xE9s","green")}
      ${e.est.settings.points_enabled&&l("#/classement","trophy","Classement","amber")}
      ${t&&l("#/extras","userplus","Extras","brand")}
      ${l("#/historique","file","Historique")}
    </div>
    <div class="card flush" style="margin-top:16px">
      <button class="row" style=${De} disabled=${s} onClick=${i}><${m} n="tablet" /><div class="grow t">Mode tablette partagée</div><${m} n="chev" /></button>
      <a class="row" href="#/notifications"><${m} n="bell" /><div class="grow t">Notifications${e.unread?` (${e.unread})`:""}</div><${m} n="chev" /></a>
      <a class="row" href="#/reglages"><${m} n="gear" /><div class="grow t">Réglages</div><${m} n="chev" /></a>
      ${e.member.role==="owner"&&a`<a class="row" href="#/abonnement"><${m} n="card" /><div class="grow t">Abonnement</div><${m} n="chev" /></a>`}
      <a class="row" href="#/moi"><${m} n="user" /><div class="grow t">Mon profil</div><${m} n="chev" /></a>
    </div>`}function cn(){let{data:e,reload:t}=M("/punch/me"),[s,n]=S();if(!e||!e.phone_punch)return null;let l=async d=>{let c=await new Promise(p=>{if(!navigator.geolocation)return p(null);navigator.geolocation.getCurrentPosition(o=>p(o.coords),()=>p(null),{enableHighAccuracy:!0,timeout:1e4})}),r=await n(()=>w("/punch",{action:d,lat:c?.latitude,lng:c?.longitude}));r&&(R(r.message),t())},i=e.open;return a`<div class="card"><h3>Pointage</h3>
    <div class="s" style="margin-bottom:12px">${i?`${i.break_start?"En pause":"Point\xE9(e)"} depuis ${C(i.break_start||i.in_at)} \xB7 ${V(Date.now()-i.in_at-i.break_min*6e4)} travaill\xE9es`:"Pas encore point\xE9(e)"}</div>
    ${i?a`<div class="split"><button class="btn" disabled=${s} onClick=${()=>l("break")}>${i.break_start?"Fin de pause":"Pause"}</button>
        <button class="btn dark" disabled=${s} onClick=${()=>l("out")}>Départ</button></div>`:a`<button class="btn green block" disabled=${s} onClick=${()=>l("in")}><${m} n="clock" />Pointer mon arrivée</button>`}
  </div>`}function un(){let e=k.me,[t,s]=x(localStorage.getItem(Je)||"auto"),n=$=>{s($),$==="auto"?localStorage.removeItem(Je):localStorage.setItem(Je,$),document.documentElement.dataset.theme=$==="auto"?matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light":$},[l,i]=x(e.user?.name||""),[d,c]=x(""),[r,p]=S(),o=K().get("nom"),g=async()=>{await w("/auth/logout").catch(()=>{}),location.hash="#/",location.reload()};return a`
    <${I} title=${e.member.role==="extra"?"Profil":"Mon profil"} backTo=${F(e)?"/menu":void 0} sub=${`${Y[e.member.role]} \xB7 ${e.est.name}`} />
    ${e.member.role!=="hr"&&a`<${cn} />`}
    ${fe(e)&&a`<div class="card flush">
      <a class="row" href="#/demandes"><${m} n="bell" /><div class="grow t">Demandes de mission</div><${m} n="chev" /></a>
      <a class="row" href="#/missions"><${m} n="calendar" /><div class="grow t">Mes missions</div><${m} n="chev" /></a>
      <a class="row" href="#/documents"><${m} n="file" /><div class="grow t">Mes documents</div><${m} n="chev" /></a>
    </div>`}
    ${e.member.role!=="hr"&&a`<div class="card flush">
      ${a`<a class="row" href="#/mes-heures"><${m} n="calendar" /><div class="grow t">Mes heures</div><${m} n="chev" /></a>`}
      ${e.member.role!=="extra"&&a`<a class="row" href="#/conges"><${m} n="sun" /><div class="grow t">Mes congés</div><${m} n="chev" /></a>`}
      ${e.est.settings.points_enabled&&["employee","extra"].includes(e.member.role)&&a`<a class="row" href="#/classement"><${m} n="trophy" /><div class="grow t">Points et classement</div><${m} n="chev" /></a>`}
    </div>`}
    <div class="card" style=${o&&!e.user.name?"border:2px solid var(--brand)":""}><label class="lbl" style="margin-top:0">Prénom et nom</label>
      <div style="display:flex;gap:8px"><input class="input" value=${l} onInput=${$=>i($.target.value)} autocomplete="name" />
        <button class="btn dark" disabled=${r||!l.trim()||l===e.user.name} onClick=${async()=>{await p(()=>w("/profile",{name:l}),"Nom enregistr\xE9")&&B()}}>OK</button></div>
      <div class="s" style="margin-top:6px">${e.user.phone}</div></div>
    ${e.member.role!=="hr"&&a`<div class="card"><label class="lbl" style="margin-top:0">Code PIN de la tablette · ${e.member.has_pin?"d\xE9fini":"\xE0 d\xE9finir"}</label>
      <div style="display:flex;gap:8px"><input class="input" type="password" inputmode="numeric" maxlength="4" placeholder="4 chiffres" value=${d} onInput=${$=>c($.target.value.replace(/\D/g,""))} aria-label="Nouveau code PIN" />
        <button class="btn dark" disabled=${r||d.length!==4} onClick=${async()=>{await p(()=>w("/me/pin",{pin:d}),"Code PIN enregistr\xE9")&&(c(""),B())}}>OK</button></div></div>`}
    ${e.user&&a`<${Zt} />`}
    <div class="card"><label class="lbl" style="margin-top:0">Apparence</label>
      <div style="margin-bottom:-14px"><${X} value=${t} onChange=${n} options=${[{v:"auto",l:"Auto"},{v:"light",l:"Clair"},{v:"dark",l:"Sombre"}]} /></div></div>
    <div class="card flush">
      <button class="row" style=${De} disabled=${r} onClick=${()=>p(()=>pt(),"Notifications activ\xE9es")}><${m} n="bell" /><div class="grow t">Activer les notifications sur cet appareil</div></button>
      <a class="row" href="#/notifications"><${m} n="list" /><div class="grow t">Mes notifications${e.unread?` (${e.unread})`:""}</div><${m} n="chev" /></a>
      ${e.memberships.filter($=>$.est_id!==e.est.id).map($=>a`<button class="row" style=${De}
        onClick=${async()=>{await p(()=>w("/switch",{est_id:$.est_id}))&&(await B(),A("/"))}}><${m} n="swap" /><div class="grow"><div class="t">Passer à ${$.name}</div><div class="s">${Y[$.role]}</div></div></button>`)}
      ${e.member.role!=="extra"&&a`<a class="row" href="#/creer"><${m} n="plus" /><div class="grow t">Créer un autre établissement</div></a>`}
      <button class="row" style=${`${De};border-bottom:0;color:var(--red)`} onClick=${g}><${m} n="logout" /><div class="grow t">Se déconnecter</div></button>
    </div>`}function pn(){let{data:e,error:t,reload:s}=M("/notifications");return j(()=>{e?.some(n=>!n.read)&&w("/notifications/read").then(B).catch(()=>{})},[e]),e?a`<div class="app nonav" style="padding:0">
    <${I} close title="Notifications" />
    ${e.length?a`<div class="card flush">${e.map(n=>a`<a class="row" href=${(n.url||"/#/").replace(/^\//,"")} style=${n.read?"":"background:var(--brand-50)"}>
      <div class="grow"><div class="t">${n.title}</div><div class="s">${n.body}</div></div><span class="s">${ge(n.at)}</span></a>`)}</div>`:a`<div class="card empty">Aucune notification.</div>`}
  </div>`:t?a`<${H} error=${t} reload=${s} />`:a`<${T} />`}function $n(){let{data:e,error:t,reload:s}=M("/settings"),[n,l]=x(null),[i,d]=S();if(j(()=>{e&&l({...e,posts:e.settings.posts.join(", "),suppliers:e.settings.suppliers.join(", ")})},[e]),!n)return t?a`<${H} error=${t} reload=${s} />`:a`<${T} />`;let c=n.settings,r=(v,h)=>l({...n,settings:{...c,[v]:h}}),p=(v,h,_)=>a`<label class="switch"><span>${h}</span><span style="display:flex;gap:6px;align-items:center"><input class="input" type="number" min="0" style="width:84px" value=${c[v]} onInput=${E=>r(v,Number(E.target.value))} />${_}</span></label>`,o=(v,h,_)=>a`<label class="switch"><span>${h}${_&&a`<div class="s">${_}</div>`}</span><input type="checkbox" checked=${!!c[v]} onChange=${E=>r(v,E.target.checked)} /></label>`,g=v=>v.split(",").map(h=>h.trim()).filter(Boolean),$=async()=>{let v={...n,settings:{...c,posts:g(n.posts),suppliers:g(n.suppliers)}};await d(()=>G("/settings",{method:"PUT",body:v}),"R\xE9glages enregistr\xE9s")&&B()},u=()=>navigator.geolocation?.getCurrentPosition(v=>{l({...n,lat:v.coords.latitude,lng:v.coords.longitude}),R("Position relev\xE9e : pensez \xE0 enregistrer")},()=>R("Localisation refus\xE9e",!0),{enableHighAccuracy:!0}),b=(v,h)=>_=>r("services",c.services.map((E,L)=>L===v?{...E,[h]:_.target.value}:E));return a`<div class="app nonav" style="padding:0">
    <${I} backTo="/menu" title="Réglages" />
    <label class="lbl">Établissement</label>
    <input class="input" value=${n.name} onInput=${v=>l({...n,name:v.target.value})} aria-label="Nom" />
    <input class="input" style="margin-top:8px" value=${n.address} onInput=${v=>l({...n,address:v.target.value})} aria-label="Adresse" placeholder="Adresse" />
    <label class="lbl">Services</label>
    <div class="card flush">${c.services.map((v,h)=>a`<div class="switch"><b>${v.name}</b><span style="display:flex;gap:6px">
      <input class="input" type="time" style="width:110px" value=${v.start} aria-label=${`D\xE9but ${v.name}`} onInput=${b(h,"start")} />
      <input class="input" type="time" style="width:110px" value=${v.end} aria-label=${`Fin ${v.name}`} onInput=${b(h,"end")} /></span></div>`)}</div>
    <label class="lbl">Postes (séparés par des virgules)</label><input class="input" value=${n.posts} onInput=${v=>l({...n,posts:v.target.value})} />
    <label class="lbl">Fournisseurs</label><input class="input" value=${n.suppliers} onInput=${v=>l({...n,suppliers:v.target.value})} />
    <label class="lbl">Pointage</label>
    <div class="card flush">
      ${o("phone_punch","Pointage depuis le t\xE9l\xE9phone","Sinon uniquement sur la tablette")}
      <label class="switch"><span>Exiger d'être sur place<div class="s">Position GPS ou Wi-Fi de l'établissement · ${n.lat!=null?"position enregistr\xE9e":"aucune position enregistr\xE9e"}</div></span><input type="checkbox" checked=${n.geo_required} onChange=${v=>l({...n,geo_required:v.target.checked})} /></label>
      <div class="switch"><button class="btn small" onClick=${u}>Je suis dans l'établissement</button>
        <span style="display:flex;gap:6px;align-items:center"><input class="input" type="number" style="width:84px" value=${n.radius_m} onInput=${v=>l({...n,radius_m:v.target.value})} aria-label="Rayon en mètres" />m</span></div>
      <div class="switch"><span>Wi-Fi de l'établissement<div class="s">${n.wifi?n.on_wifi?"Enregistr\xE9 \xB7 vous y \xEAtes connect\xE9":"Enregistr\xE9":"Aucun Wi-Fi enregistr\xE9"}</div></span>
        <button class="btn small" disabled=${i} onClick=${async()=>{await d(()=>w("/settings/wifi",{}),"Wi-Fi enregistr\xE9")&&s()}}>${n.wifi&&n.on_wifi?"Mettre \xE0 jour":"J'y suis connect\xE9"}</button></div>
      ${n.wifi&&a`<div class="switch"><span class="s">Pour retirer le Wi-Fi enregistré</span><button class="btn small" disabled=${i} onClick=${async()=>{await d(()=>w("/settings/wifi",{clear:!0}),"Wi-Fi retir\xE9")&&s()}}>Retirer</button></div>`}
      ${p("break_auto_min","Pause d\xE9duite automatiquement","min")}
      ${p("break_auto_after_h","\u2026 au-del\xE0 de","h")}
      ${p("forget_reminder_min","Rappel d\u2019oubli de d\xE9pointage apr\xE8s la fin du service","min")}
      ${p("forget_alert_min","Alerte au manager apr\xE8s","min")}
    </div>
    <label class="lbl">Checklists et motivation</label>
    <div class="card flush">
      ${o("anti_rush","D\xE9lai minimum entre deux t\xE2ches","On ne peut pas tout cocher d'un coup. Chaque point peut avoir sa dur\xE9e dans le mod\xE8le.")}
      ${c.anti_rush&&p("task_min_sec","D\xE9lai par d\xE9faut","s")}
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
    <${Q}><button class="btn brand block big" disabled=${i} onClick=${$}>Enregistrer</button><//>
  </div>`}function aa(){let e=k.me;return a`<${Xt} header=${t=>a`<${I} backTo=${e.est.plan?"/menu":void 0} title="Abonnement" sub=${t} />`} />
    ${!e.est.plan&&a`<button class="btn block" style="margin-top:12px" onClick=${()=>A("/moi")}>Mon profil</button>`}`}var De,Je;De="width:100%;background:none;border-left:0;border-right:0;border-top:0;text-align:left;cursor:pointer";Je="rush-theme";function na(e,t=Bt){for(let[s,n]of t){let l=Os(s,e);if(l)return[n,l,s]}return[null,null,null]}function vn({path:e}){let{actor:t}=k;if(j(()=>{if(!t)return;let l=setTimeout(()=>{re({actor:null}),A("/")},t.until-Date.now());return()=>clearTimeout(l)},[t]),!t||e==="/"||!k.me.member)return a`<${ws} />`;let[s,n]=na(e,Bt.filter(([l])=>ia.includes(l)));return s?a`<div class="app">
    <div class="card dark" style="display:flex;align-items:center;gap:10px"><${m} n="user" /><b style="flex:1">${t.name}</b>
      <button class="btn small" onClick=${()=>{re({actor:null}),A("/")}}>Terminer</button></div>
    <${s} ...${n} /></div>`:a`<${ws} />`}function mn(){let{me:e,actor:t}=Ia(),s=Aa();if(j(()=>{document.title=bn(s,e)},[s,e]),j(()=>{B().catch(()=>re({me:{user:null}}))},[t?.token]),j(()=>{if(e?.tablet||e?.member?.role!=="extra")return;let $=()=>document.hidden||B().catch(()=>{}),u=setInterval($,3e4);return document.addEventListener("visibilitychange",$),()=>{clearInterval(u),document.removeEventListener("visibilitychange",$)}},[e?.tablet,e?.member?.role]),j(()=>{re({onSignalDone:e?.tablet?()=>{re({actor:null}),A("/")}:null})},[e?.tablet]),!e)return a`<${T} />`;if(e.tablet)return a`<${vn} path=${s} /><${ce} />`;let n=Os("/rejoindre/:token",s);if(n)return a`<${Yt} token=${n.token} key=${n.token} /><${ce} />`;if(!e.est||!e.member)return e.user||s.startsWith("/inscription")?a`<${Qt} path=${s.startsWith("/inscription")?s:"/inscription"} /><${ce} />`:a`<${Ut} /><${ce} />`;if(s==="/creer")return a`<${sa} /><${ce} />`;let l=fe(e)?"employee":e.member.role;if(!e.est.plan&&!["/moi","/abonnement"].includes(s.split("?")[0]))return a`<div class="app"><${aa} /></div><${ce} />`;let i=(At[l==="owner"?"manager":l]||At.employee)(Ee(e)),[d,c]=s==="/"?[Rt[l],{}]:na(s),r=l==="extra"&&gn.some($=>s.startsWith($));(!d||r)&&(d=Rt[l],c={});let p=r?"/":s.split("?")[0],o=i.some($=>$.to===p),g=["owner","manager","employee"].includes(l);return a`
    <div class="app">
      <${d} ...${c} />
    </div>
    ${o&&g&&p!=="/signaler"&&a`<${Gs} />`}
    ${o&&a`<${Ta} items=${i} path=${p} />`}
    <${ce} />`}var At,Rt,Bt,ia,Ms={"/taches":"T\xE2ches","/checklist":"Checklist","/tache":"Nouvelle t\xE2che","/modeles":"Mod\xE8les de checklists","/modele":"Mod\xE8le de checklist","/signaler":"Signaler un incident","/incidents":"Incidents","/passation":"Passation","/passation/rediger":"R\xE9diger la passation","/infos":"Infos du jour","/historique":"Historique","/hygiene":"Hygi\xE8ne HACCP","/reception":"R\xE9ception de marchandises","/depointages":"D\xE9pointages \xE0 valider","/heures":"Heures de l'\xE9quipe","/mes-heures":"Mes heures","/conges":"Cong\xE9s","/classement":"Points et classement","/equipe":"\xC9quipe","/extras":"Extras","/extras/dispo":"Demander un extra","/extras/demande":"Demande d'extra","/messages":"Messages","/demandes":"Demandes de mission","/missions":"Mes missions","/documents":"Mes documents","/menu":"Menu","/moi":"Mon profil","/notifications":"Notifications","/reglages":"R\xE9glages","/abonnement":"Abonnement","/creer":"Cr\xE9er un \xE9tablissement","/inscription":"Cr\xE9er un compte","/connexion":"Connexion","/rejoindre":"Rejoindre une \xE9quipe"},Ps={gerant:"Compte g\xE9rant",manager:"Compte manager",employe:"Compte employ\xE9",extra:"Compte extra",equipe:"Rejoindre une \xE9quipe",tarif:"Choisir une offre",etablissement:"Cr\xE9er un \xE9tablissement",telephone:"Recevoir mon code"};function bn(e,t){let s=e.split("?")[0].split("/").filter(Boolean);return t?.tablet?"Tablette \xB7 Rushly":(t&&!t.member&&!["inscription","rejoindre"].includes(s[0])&&(s=[t.user?"inscription":"connexion"]),t?.member&&!t.est.plan&&!["moi","inscription","rejoindre","creer"].includes(s[0])&&(s=["abonnement"]),s[0]==="inscription"&&s[1]?`${Ps[s[2]]||Ps[s[1]]||"Cr\xE9er un compte"} \xB7 Rushly`:`${Ms["/"+s.slice(0,2).join("/")]||Ms["/"+s[0]]||(t?.member?.role==="extra"&&!fe(t)?"Demandes de mission":"Accueil")} \xB7 ${t?.est?.name&&t.member&&s[0]!=="rejoindre"?`${t.est.name} \xB7 `:""}Rushly`)}var gn=["/taches","/checklist/","/incidents","/passation","/infos","/hygiene","/reception"];At={manager:e=>[{to:"/",icon:"home",label:"Accueil"},{to:"/taches",icon:"tasks",label:"T\xE2ches"},{to:"/incidents",icon:"alert",label:"Incidents"},{to:"/passation",icon:"swap",label:"Passation"},e?{to:"/extras",icon:"userplus",label:"Extras"}:{to:"/menu",icon:"gear",label:"Menu"}],employee:()=>[{to:"/",icon:"home",label:"Accueil"},{to:"/taches",icon:"tasks",label:"T\xE2ches"},{to:"/incidents",icon:"alert",label:"Incidents"},{to:"/passation",icon:"swap",label:"Passation"},{to:"/moi",icon:"user",label:"Moi"}],extra:()=>[{to:"/",icon:"bell",label:"Demandes"},{to:"/missions",icon:"calendar",label:"Missions"},{to:"/documents",icon:"file",label:"Documents"},{to:"/moi",icon:"user",label:"Profil"}],hr:()=>[{to:"/",icon:"userplus",label:"Extras"},{to:"/moi",icon:"user",label:"Profil"}]},Rt={owner:ft,manager:ft,employee:ft,extra:Es,hr:Cs},Bt=[["/taches",La],["/checklist/:id",za],["/tache/nouvelle",Ha],["/modeles",Ba],["/modele/:id",Fa],["/signaler",Va],["/incidents",Oa],["/incidents/:id",Ua],["/passation",Wa],["/passation/rediger",Ga],["/infos",Ja],["/historique",Qa],["/hygiene",Ka],["/reception",Ya],["/depointages",Xa],["/heures",ns],["/mes-heures",is],["/conges",ls],["/classement",ds],["/equipe",Za],["/extras",Cs],["/extras/dispo",tn],["/extras/demande/:id",sn],["/extras/:id",an],["/messages",nn],["/messages/:thread",ln],["/demandes",Es],["/missions",rn],["/documents",on],["/menu",dn],["/moi",un],["/notifications",pn],["/reglages",$n],["/abonnement",aa],["/creer",sa]],ia=["/taches","/checklist/:id","/signaler","/incidents/:id"];Ea(a`<${mn} />`,document.getElementById("app"));"serviceWorker"in navigator&&navigator.serviceWorker.register("/sw.js").catch(()=>{});export{O as Avatar,J as Choices,H as ErrorBox,Q as Footer,I as Header,m as Icon,T as Loading,$e as Progress,Y as ROLE_LABELS,X as Segmented,Z as Sheet,G as api,V as dur,pt as enableNotifications,K as getQuery,A as go,C as hhmm,a as html,F as isManager,Ee as isPro,z as isoDate,w as post,B as refreshMe,W as shortDate,k as store,R as toast,S as useAction,M as useApi,j as useEffect,Be as useRef,x as useState};
