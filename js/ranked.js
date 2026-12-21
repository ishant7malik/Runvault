
(() => {
 const API='https://api.mcsrranked.com', USER='ishantmalik';
 const $=s=>document.querySelector(s);
 const button=$('#sync-ranked'), status=$('#sync-status'), container=$('#ranked-runs');
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const unwrap=x=>x&&Object.prototype.hasOwnProperty.call(x,'data')?x.data:x;
 const fmt=ms=>{if(ms==null||!Number.isFinite(Number(ms)))return '—';let t=Math.max(0,Math.floor(Number(ms)/1000));const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${m}:${String(s).padStart(2,'0')}`};
 const dateFmt=sec=>{if(!sec)return 'Date unavailable';return new Date(Number(sec)*1000).toLocaleString(undefined,{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})};
 async function get(url){const res=await fetch(url,{headers:{'Accept':'application/json'}});if(!res.ok)throw new Error(`MCSR API returned HTTP ${res.status}`);const json=await res.json();if(json?.status==='error')throw new Error(typeof json.data==='string'?json.data:'MCSR Ranked returned an API error');return unwrap(json)}
 async function pool(items,limit,fn){let i=0,done=0;const out=new Array(items.length);await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{while(true){const n=i++;if(n>=items.length)break;try{out[n]=await fn(items[n],n)}catch(err){out[n]={_error:err.message}}done++;const p=$('#sync-progress-bar');if(p)p.style.width=`${Math.round(done/items.length*100)}%`;status.textContent=`Loading match details ${done}/${items.length}…`}}));return out}
 function timelineMarkup(events){if(!events.length)return '<div class="empty" style="text-align:left;padding:12px 0">No split timeline events were returned for this completion.</div>';return `<div class="split-list">${events.map(ev=>`<div class="split"><small>${esc(String(ev.type||'Event').replace(/[_-]+/g,' '))}</small><strong>${fmt(ev.time)}</strong></div>`).join('')}</div>`}
 function renderRun(m,uuid){const completion=(m.completions||[]).find(c=>c.uuid===uuid);const timeline=(m.timelines||[]).filter(t=>t.uuid===uuid).sort((a,b)=>Number(a.time)-Number(b.time));const players=m.players||[];const opponent=players.find(p=>p.uuid!==uuid)?.nickname||'Opponent unavailable';const won=m.result?.uuid===uuid;const seed=m.seed?.id?`Filtered seed · ${m.seed.overworld||'—'} / ${m.seed.nether||'—'}`:'Unfiltered seed';const splits=timelineMarkup(timeline);return `<details class="run-card"><summary style="cursor:pointer;list-style:none"><div class="run-head"><div><div class="run-title">${dateFmt(m.date)} <span class="tag ${won?'good':'neutral'}">${won?'WIN':'COMPLETED'}</span></div><div class="sub" style="margin-top:5px">vs ${esc(opponent)} · Match #${esc(m.id)} · ${esc(seed)}</div></div><div style="text-align:right"><div class="eyebrow">COMPLETION TIME</div><div class="stat-value purple" style="font-size:21px;margin:4px 0">${fmt(completion?.time)}</div></div></div></summary><div style="border-top:1px solid var(--line);margin-top:14px;padding-top:12px"><div class="sub">Recorded split timeline · elapsed time from run start</div>${splits}<div class="sub" style="margin-top:10px">Season ${esc(m.season??'—')} · ${m.beginner?'Beginner mode':'Standard mode'} · Replay ${m.replayExists?'available':'not indicated'}</div></div></details>`}
 async function sync(){button.disabled=true;button.textContent='Loading…';status.textContent='Connecting to MCSR Ranked…';container.innerHTML='<div class="card empty">Retrieving your public profile…</div>';$('#sync-progress').hidden=false;$('#sync-progress-bar').style.width='5%';
  try{
   const profile=await get(`${API}/users/${encodeURIComponent(USER)}`);
   if(!profile?.uuid)throw new Error('The public profile response did not include a player UUID.');
   $('#ranked-name').textContent=profile.nickname||USER;
   $('#ranked-meta').textContent=`UUID ${profile.uuid} · ${profile.country?profile.country.toUpperCase()+' · ':''}Public profile`;
   $('#ranked-elo').textContent=profile.eloRate==null?'—':profile.eloRate;
   status.textContent='Fetching latest 100 ranked matches…';
   const matches=await get(`${API}/users/${encodeURIComponent(USER)}/matches?count=100&type=2&sort=newest`);
   if(!Array.isArray(matches))throw new Error('Unexpected match-list response from MCSR Ranked.');
   if(matches.length===0){container.innerHTML='<div class="card empty">No ranked matches were returned for the current season.</div>';$('#ranked-completed').textContent='0';$('#ranked-checked').textContent='0';$('#ranked-pb').textContent='—';status.textContent='No matches found';return}
   const details=await pool(matches,4,async match=>await get(`${API}/matches/${encodeURIComponent(match.id)}`));
   const good=details.filter(m=>m&&!m._error&&Array.isArray(m.completions)&&m.completions.some(c=>c.uuid===profile.uuid));
   good.sort((a,b)=>Number(b.date)-Number(a.date));
   $('#ranked-checked').textContent=matches.length;
   $('#ranked-completed').textContent=good.length;
   const times=good.map(m=>(m.completions||[]).find(c=>c.uuid===profile.uuid)?.time).filter(x=>Number.isFinite(Number(x)));
   $('#ranked-pb').textContent=times.length?fmt(Math.min(...times)):'—';
   container.innerHTML=good.length?good.map(m=>renderRun(m,profile.uuid)).join(''):'<div class="card empty">No completed runs were found in the latest 100 ranked matches. Forfeits and matches without your completion record are excluded.</div>';
   const errors=details.filter(x=>x?._error).length;
   status.textContent=`Loaded ${good.length} completed runs from ${matches.length} matches${errors?` · ${errors} detail requests failed`:''}.`;
  }catch(err){
   console.error(err);
   container.innerHTML=`<div class="card"><div class="eyebrow" style="color:var(--red)">COULD NOT LOAD RANKED DATA</div><p class="sub" style="margin-top:8px">${esc(err.message||'Unknown error')}</p><p class="sub" style="margin-top:8px">This can happen if MCSR Ranked is temporarily unavailable or the browser blocks cross-origin API requests. Try again from the published GitHub Pages site.</p></div>`;
   status.textContent='Connection failed';
  }finally{button.disabled=false;button.textContent='Refresh ranked runs';}
 }
 button.addEventListener('click',sync);
})();
