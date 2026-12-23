(function(){
  const U=[["Saldo","*222#"],["Datos","*222*328#"],["Bonos USD","*222*266#"],["Planes","*133#"],["Adelanta","*234#"]];
  const K=["al_custom_towers","custom_towers","antena_libre_custom_towers"];
  function parseCsv(txt){
    const lines=txt.split(/\r?\n/).filter(l=>l.trim());
    if(lines.length<2)return[];
    const sep=lines[0].includes(";")?";":(lines[0].includes("\t")?"\t":",");
    const h=lines[0].split(sep).map(x=>x.trim().toLowerCase().replace(/^"|"$/g,""));
    return lines.slice(1).map((l,i)=>{
      const c=l.split(sep).map(x=>x.trim().replace(/^"|"$/g,""));
      const r={}; h.forEach((k,j)=>r[k]=c[j]??"");
      const lat=Number(r.lat||r.latitude||r.y||0), lon=Number(r.lon||r.lng||r.longitude||r.x||0);
      return {id:r.id||r.cid||("cu368_"+i),lat,lon,mcc:r.mcc||"368",mnc:r.mnc||"01",band:r.band||r.tech||"LTE",label:r.name||r.site||("Torre "+(i+1))};
    }).filter(t=>Number.isFinite(t.lat)&&Number.isFinite(t.lon)&&(t.lat||t.lon));
  }
  function saveTowers(raw,out,title){
    const t=(raw||"").trim(); if(!t){out.textContent="Archivo vacío.";return;}
    const arr=t.startsWith("{")||t.startsWith("[")?(Array.isArray(JSON.parse(t))?JSON.parse(t):(JSON.parse(t).towers||[])):parseCsv(t);
    const prev=JSON.parse(localStorage.getItem("al_custom_towers")||"[]");
    const all=prev.concat(arr);
    K.forEach(k=>localStorage.setItem(k,JSON.stringify(all)));
    window.__LIBRE_IMPORTED_TOWERS__=all;
    window.dispatchEvent(new CustomEvent("antena-towers-imported",{detail:{count:arr.length,total:all.length,towers:all}}));
    if(title)title.textContent="Antena Libre ("+all.length+")";
    out.textContent="Importadas: "+arr.length+" (total: "+all.length+")";
  }
  window.LibreNativeImport=function(txt){
    const out=document.getElementById("al-out"), title=document.getElementById("al-title");
    try{saveTowers(txt,out,title);}catch(e){if(out)out.textContent="Error: "+e.message;}
  };
  function beep(rsrp){
    try{const c=new(window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();
      o.frequency.value=420+Math.max(0,Math.min(1,(rsrp+130)/60))*680; g.gain.value=.08;
      o.connect(g);g.connect(c.destination);o.start();setTimeout(()=>{o.stop();c.close();},110);}catch(_){}
  }
  function mount(){
    if(document.getElementById("al-fab"))return;
    const fab=document.createElement("button"); fab.id="al-fab"; fab.type="button"; fab.textContent="ETECSA";
    fab.style="position:fixed;right:12px;bottom:76px;z-index:9998;padding:9px 14px;border-radius:999px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font:600 12px/1 sans-serif;";
    document.body.appendChild(fab);
    const m=document.createElement("div"); m.id="al-modal";
    m.style="display:none;position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.9);padding:14px;overflow:auto;font-family:sans-serif;color:#fff;";
    const tot=JSON.parse(localStorage.getItem("al_custom_towers")||"[]").length;
    m.innerHTML=`<div style="max-width:500px;margin:10px auto;padding:14px;border-radius:12px;border:1px solid #334155;background:#0f172a;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <b id="al-title">Antena Libre (${tot})</b>
        <button id="al-x" type="button" style="padding:5px 10px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #475569;">Cerrar</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
        ${U.map(([n,c])=>`<button data-u="${c}" type="button" style="padding:7px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #475569;font-size:12px;">${n} ${c}</button>`).join("")}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
        <button id="al-imp" type="button" style="padding:7px 11px;border-radius:8px;background:#0284c7;color:#fff;border:0;">Importar</button>
        <button id="al-paste-btn" type="button" style="padding:7px 11px;border-radius:8px;background:#2563eb;color:#fff;border:0;">Importar pegado</button>
        <button id="al-exp" type="button" style="padding:7px 10px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #475569;">Exportar</button>
        <button id="al-beep" type="button" style="padding:7px 10px;border-radius:8px;background:#0f766e;color:#fff;border:0;">Pitido</button>
        <button id="al-dark" type="button" style="padding:7px 10px;border-radius:8px;background:#334155;color:#fff;border:0;">Apagón</button>
        <button id="al-wipe" type="button" style="padding:7px 10px;border-radius:8px;background:#7f1d1d;color:#fff;border:0;">Borrar</button>
      </div>
      <textarea id="al-txt" rows="3" placeholder="Pega 368.csv o JSON..." style="width:100%;box-sizing:border-box;padding:7px;border-radius:8px;background:#fff;color:#0f172a;margin-bottom:8px;"></textarea>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
        <input id="al-ah" type="number" value="12" style="width:76px;padding:6px;border-radius:6px;color:#0f172a;">
        <input id="al-w" type="number" value="15" style="width:76px;padding:6px;border-radius:6px;color:#0f172a;">
        <button id="al-bat" type="button" style="padding:6px 10px;border-radius:8px;background:#14532d;color:#fff;border:0;">Autonomía</button>
        <input id="al-exp-dt" type="datetime-local" style="padding:5px;border-radius:6px;color:#0f172a;">
        <button id="al-pkg" type="button" style="padding:6px 10px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #475569;">Paquete</button>
      </div>
      <details style="margin-bottom:6px;"><summary>Horas, mapas offline, sustitución y PIN</summary>
        <p style="font-size:12px;color:#cbd5e1;margin:6px 0;">Madrugada 02-05h suele ir mejor. Mapas offline: MBTiles/OSM por provincia. Sustitución: RG-6 reciclado (tramos cortos), latón/cobre, malla. Planos intactos.</p>
        <input id="al-pin" type="password" placeholder="PIN" style="padding:5px;border-radius:6px;color:#0f172a;">
        <button id="al-pin-s" type="button" style="padding:5px 9px;border-radius:8px;background:#334155;color:#fff;border:0;">Guardar PIN</button>
      </details>
      <div id="al-out" style="font-size:12px;color:#93c5fd;">Listo.</div>
    </div>`;
    document.body.appendChild(m);
    const out=m.querySelector("#al-out"), title=m.querySelector("#al-title");
    fab.onclick=()=>{const p=localStorage.getItem("al_pin");if(p&&prompt("PIN:")!==p){alert("PIN incorrecto");return;}m.style.display="block";};
    m.querySelector("#al-x").onclick=()=>m.style.display="none";
    m.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>{
      if(window.AntenaBridge&&AntenaBridge.dialUssd)AntenaBridge.dialUssd(b.dataset.u);
      else location.href="tel:"+encodeURIComponent(b.dataset.u);
    });
    m.querySelector("#al-imp").onclick=()=>{
      if(window.AntenaBridge&&typeof AntenaBridge.pickTowersFile==="function"){AntenaBridge.pickTowersFile();out.textContent="Abriendo selector...";return;}
      out.textContent="Sin puente nativo; usa Importar pegado.";
    };
    m.querySelector("#al-paste-btn").onclick=()=>saveTowers(m.querySelector("#al-txt").value,out,title);
    m.querySelector("#al-exp").onclick=()=>{const d=localStorage.getItem("al_custom_towers")||"[]";navigator.clipboard&&navigator.clipboard.writeText(d);out.textContent="JSON copiado.";};
    m.querySelector("#al-beep").onclick=()=>{beep(-90);out.textContent="Pitido OK.";};
    m.querySelector("#al-dark").onclick=()=>{document.body.style.filter=document.body.style.filter?"":"brightness(.65)";};
    m.querySelector("#al-wipe").onclick=()=>{K.forEach(k=>localStorage.removeItem(k));localStorage.removeItem("al_signal_samples");title.textContent="Antena Libre (0)";out.textContent="Borrado.";};
    m.querySelector("#al-bat").onclick=()=>{const ah=+m.querySelector("#al-ah").value||0,w=+m.querySelector("#al-w").value||1;out.textContent="~"+((ah*12*.8)/w).toFixed(1)+" h (12V).";};
    m.querySelector("#al-pkg").onclick=()=>{const v=m.querySelector("#al-exp-dt").value;if(!v)return;const h=Math.round((new Date(v)-Date.now())/36e5);out.textContent=h<=0?"Vencido":"~"+h+" h restantes.";};
    m.querySelector("#al-pin-s").onclick=()=>{localStorage.setItem("al_pin",m.querySelector("#al-pin").value||"");out.textContent="PIN guardado.";};
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
})();
