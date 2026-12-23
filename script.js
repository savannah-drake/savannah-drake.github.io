/* Project data. `file` is the name shown on the card; `ext` fills the preview when there's no image. */
const projects = [
 {id:'airlines',file:'delay_risk_model.py',ext:'.py',name:'American Airlines Delay Prediction',category:'machine learning',kind:'Machine learning app',short:'Which flight sequences are likely to be disrupted, and why.',desc:'I led a 4-person team working with an American Airlines stakeholder to predict flight-sequence disruptions from flight, crew and weather data. We turned the model results (AUC around 0.66) into a decision-support app that dispatchers and analysts can actually read.',tags:['Python','XGBoost','scikit-learn','NumPy','SQL','Snowflake','Streamlit'],image:'assets/images/flight_ops_dashboard.png',link:'https://b2-american-airlines-disruption-risk.streamlit.app/',secondary:'assets/images/flight_ops_dashboard.png',secondaryText:'View the poster',color:'peach'},
 {id:'sprintwheel',file:'sprintwheel.tsx',ext:'.tsx',name:'SprintWheel',category:'full stack',kind:'Full-stack web app',short:'A web app for planning sprints and tracking deadlines.',desc:'A full-stack agile project management app for planning sprints, organizing a backlog and keeping track of deadlines.',tags:['React','TypeScript','FastAPI','Supabase'],link:'https://sprintwheel-frontend.vercel.app/',color:'lavender'},
 {id:'freshfood',file:'fresh_food_access.geojson',ext:'.geojson',name:'Invest Atlanta Fresh Food Access',category:'geospatial',kind:'Geospatial dashboard',award:'Best Project Poster, Emory AI/Data Lab Symposium',short:'Atlanta neighborhoods with high need and few places to buy fresh food.',desc:'An interactive dashboard with maps, filters and tract-level KPIs across 211 Atlanta census tracts. I built a food-access need index from 8,000+ records covering SNAP participation, poverty, food retail and MARTA access, then used it to flag 53 tracts for targeted investment.',tags:['Python','pandas','GeoPandas','Matplotlib','Streamlit'],image:'assets/images/ffa_dashboard.png',link:'https://fresh-food-access-dashboard.streamlit.app/',photo:'images/fresh-food-presenting.jpg',photoCaption:'Presenting at Emory\'s AI/Data Lab Symposium, where it won Best Project Poster.',secondary:'assets/images/ffa_dashboard.png',secondaryText:'View the poster',color:'green'},
 {id:'fifa',file:'fifa26_transit.geojson',ext:'.geojson',name:'FIFA 2026 Transit & Investment',category:'geospatial',kind:'Research poster',short:'Which Atlanta neighborhoods to invest in before the World Cup.',desc:'Random Forest ridership models combined with an analysis of MARTA access and business disinvestment around Mercedes-Benz Stadium. The result: 5 priority Neighborhood Statistical Areas for World Cup 2026 investment planning, built with Invest Atlanta.',tags:['Python','Random Forest','GeoPandas','GIS'],image:'assets/images/FIFA26_DisinvestmentProject.png',link:'assets/images/FIFA26_DisinvestmentProject.png',linkText:'View the poster',color:'blue'},
 {id:'ml',file:'ml_pipeline.ipynb',ext:'.ipynb',name:'Machine Learning Analysis',category:'machine learning',kind:'Modeling pipeline',short:'I compare different models and explain the tradeoffs in plain terms.',desc:'A modular pipeline for comparing models and explaining the tradeoffs between them in plain terms.',tags:['Python','scikit-learn','Jupyter','Streamlit'],link:'https://savannah-drake-ml-analysis-pipeline-app-m4mgao.streamlit.app/',color:'yellow'},
 {id:'spotify',file:'spotify_clusters.py',ext:'.py',name:'Spotify Audio Clustering',category:'machine learning',kind:'Unsupervised learning app',short:'Grouping songs by how they actually sound.',desc:'Clusters songs by their audio features, then lets you explore which tracks and genres end up sounding alike.',tags:['Python','K-means','Streamlit'],link:'https://savannah-drake--spotify-audio-clustering-app-8d3lfi.streamlit.app/',color:'pink'}
];

const sections = {
 projects:{title:'projects',crumb:'Projects',status:'Click a project to see the details.'},
 about:{title:'about_me',crumb:'About me',status:'Scroll down, then pass or check at the bottom.',count:'1 profile'},
 experience:{title:'experience',crumb:'Experience',status:'Last updated December 2026.',count:'5 items'},
 skills:{title:'toolkit',crumb:'Toolkit',status:'Project names open the project.',count:'1 file'},
 contact:{title:'new message',crumb:'Contact',status:'Sends from your own email app.',count:''},
 video:{title:'ootd_internship_edition.mov',crumb:'ootd_internship_edition.mov',status:'OOTD: internship edition.',count:'1 file'},
 trash:{title:'trash',crumb:'Trash',status:'Emptying the trash is disabled. These stay as a reminder.',count:'4 items'}
};
const EMAIL='sidrake10@outlook.com';

const win=document.getElementById('app-window'),content=document.getElementById('window-content'),title=document.getElementById('window-title'),crumb=document.getElementById('breadcrumb'),count=document.getElementById('toolbar-count'),status=document.getElementById('status-description');
let current='home',selected=null,filter='all',history=[];
let aboutSeen=false,sequenceTimers=[],activeDialog=null,lastTrigger=null;

function escapeHtml(str){return String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

function openSection(section,save=true){
 win.querySelector('.match-toast')?.remove();
 if(section==='home'){closeAll();return;}
 if(!sections[section])section='projects';
 if(section!=='about')clearSequence();
 if(save&&current!==section&&current!=='home')history.push(current);
 current=section;selected=null;
 win.classList.add('is-active');win.focus({preventScroll:true});
 const s=sections[section];
 title.textContent=s.title;crumb.textContent='Desktop / '+s.crumb;count.textContent=s.count||'';status.textContent=s.status;
 const frag=document.getElementById(section+'-template').content.cloneNode(true);
 if(section==='about')wirePhotos(frag);
 content.querySelectorAll('video').forEach(v=>v.pause());
 content.replaceChildren(frag);content.scrollTop=0;
 if(section==='projects')renderProjects();
 if(section==='contact')wireCompose();
 
 document.querySelectorAll('.dock button[data-open]').forEach(b=>b.classList.toggle('dock-selected',b.dataset.open===section));
}

/* About me profile: hide any photo that fails to load. */
function wirePhotos(root){
 root.querySelectorAll('img[data-photo]').forEach(img=>img.addEventListener('error',()=>img.closest('figure').remove()));
}

/* Check / Pass on the profile */
function toast(message,action,target){
 win.querySelector('.match-toast')?.remove();
 const t=document.createElement('div');t.className='match-toast';t.setAttribute('role','status');
 const m=document.createElement('p');m.textContent=message;
 const go=document.createElement('button');go.type='button';go.className='primary-btn';go.textContent=action;go.dataset.open=target;
 const x=document.createElement('button');x.type='button';x.className='text-btn';x.textContent='Keep looking';x.addEventListener('click',()=>t.remove());
 t.append(m,go,x);win.append(t);go.focus({preventScroll:true});
}

function renderProjects(){
 const grid=document.getElementById('project-grid');if(!grid)return;
 const visible=projects.filter(p=>filter==='all'||p.category===filter);
 grid.innerHTML=visible.map(p=>`<button class="project-card" data-project="${p.id}" aria-label="${escapeHtml(p.name)}">
  <div class="project-preview ${p.color}">${p.image?`<img src="${escapeHtml(p.image)}" alt="" loading="lazy" onerror="this.remove()">`:''}<span class="preview-ext">${escapeHtml(p.ext)}</span></div>
  <div class="card-details"><span class="file-name">${escapeHtml(p.file)}</span>${p.award?`<span class="award">&#9733; Best Project Poster</span>`:''}<h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.short)}</p></div></button>`).join('');
 count.textContent=`${visible.length} item${visible.length===1?'':'s'}`;
 document.querySelectorAll('.filter').forEach(el=>el.classList.toggle('is-selected',el.dataset.filter===filter));
 document.querySelectorAll('[data-count]').forEach(el=>{const c=el.dataset.count;el.textContent=projects.filter(p=>c==='all'||p.category===c).length;});
 if(selected&&!visible.some(p=>p.id===selected))hideProject();
}

function showProject(id){
 const p=projects.find(p=>p.id===id);if(!p)return;selected=id;
 const detail=document.getElementById('project-detail');detail.hidden=false;
 document.getElementById('project-grid').classList.add('has-detail');
 detail.innerHTML=`<button class="detail-back" id="detail-back">&larr; All projects</button>
 <div class="detail-hero ${p.color}">${p.image?`<img src="${escapeHtml(p.image)}" alt="Preview of ${escapeHtml(p.name)}" onerror="this.remove()">`:''}<span class="preview-ext">${escapeHtml(p.ext)}</span></div>
 <span class="file-name">${escapeHtml(p.file)} &middot; ${escapeHtml(p.kind)}</span>
 <h2>${escapeHtml(p.name)}</h2>${p.award?`<span class="award">&#9733; ${escapeHtml(p.award)}</span>`:''}<p>${escapeHtml(p.desc)}</p>
 ${p.photo?`<figure class="detail-photo"><img src="${escapeHtml(p.photo)}" alt="${escapeHtml(p.photoCaption)}" loading="lazy" onerror="this.closest('figure').remove()"><figcaption>${escapeHtml(p.photoCaption)}</figcaption></figure>`:''}
 <h3 class="detail-label">Built with</h3><div class="detail-tags">${p.tags.map(t=>`<span>${escapeHtml(t)}</span>`).join('')}</div>
 <div class="detail-actions">${p.link?`<a class="primary-btn" href="${escapeHtml(p.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.linkText||'Open the live app')}</a>`:''}${p.secondary?`<a class="secondary-btn" href="${escapeHtml(p.secondary)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.secondaryText)}</a>`:''}</div>
 <p class="external-note">Opens in a new tab.</p>`;
 status.textContent=p.name;
 content.scrollTop=0;
 document.getElementById('detail-back').focus({preventScroll:true});
}
function hideProject(){selected=null;const detail=document.getElementById('project-detail');if(detail){detail.hidden=true;document.getElementById('project-grid').classList.remove('has-detail');}if(current==='projects')status.textContent=sections.projects.status;}

function wireCompose(){
 const form=document.getElementById('compose-form');
 form.addEventListener('submit',e=>{e.preventDefault();
  const subject=document.getElementById('compose-subject').value.trim()||'Hello';
  const body=document.getElementById('compose-body').value.trim();
  location.href=`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}${body?`&body=${encodeURIComponent(body)}`:''}`;
 });
 document.getElementById('copy-email').addEventListener('click',async e=>{
  const btn=e.currentTarget;
  try{await navigator.clipboard.writeText(EMAIL);btn.textContent='Copied';}
  catch{btn.textContent=EMAIL;}
  setTimeout(()=>{btn.textContent='Copy address';},2200);
 });
}

document.addEventListener('click',event=>{
 const open=event.target.closest('[data-open]');if(open){event.preventDefault();openSection(open.dataset.open);return;}
 const go=event.target.closest('[data-goto]');if(go){filter='all';openSection('projects');showProject(go.dataset.goto);return;}
 const item=event.target.closest('[data-project]');if(item){showProject(item.dataset.project);return;}
 const filt=event.target.closest('[data-filter]');if(filt){filter=filt.dataset.filter;hideProject();renderProjects();return;}
 if(event.target.closest('#detail-back')){hideProject();return;}
 if(event.target.closest('#replay-errors')){startAboutSequence();return;}
 if(event.target.closest('#profile-like')){toast('Looks like a good fit.','Send her a message','contact');return;}
 if(event.target.closest('#profile-pass')){toast('Before you go: she has six live projects.','See the projects','projects');return;}
});
document.getElementById('close-window').addEventListener('click',closeAll);
document.getElementById('min-window').addEventListener('click',closeAll);
document.getElementById('max-window').addEventListener('click',()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});});
document.getElementById('back-button').addEventListener('click',()=>{if(current==='projects'&&selected){hideProject();return;}const prev=history.pop();if(prev)openSection(prev,false);else closeAll();});
document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;if(activeDialog)skipAboutSequence();else if(selected)hideProject();else closeAll();});

document.getElementById('year').textContent=new Date().getFullYear();
const clockFmt=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'});
function setTime(){document.getElementById('clock').textContent=clockFmt.format(new Date());}
setTime();setInterval(setTime,30000);

/* About me: one-time "system check" popups */
const errorLayer=document.getElementById('error-layer');
let popupDepth=130,deskDepth=4;
function clearSequence(){sequenceTimers.forEach(clearTimeout);sequenceTimers=[];errorLayer.replaceChildren();activeDialog=null;win.removeAttribute('inert');}
function closeAll(){win.querySelector('.match-toast')?.remove();content.querySelectorAll('video').forEach(v=>v.pause());clearSequence();current='home';history=[];selected=null;win.classList.remove('is-active');document.querySelectorAll('.dock button[data-open]').forEach(b=>b.classList.remove('dock-selected'));if(lastTrigger)lastTrigger.focus({preventScroll:true});}
function delay(fn,ms){sequenceTimers.push(setTimeout(fn,ms));}
function errorWindow(file,heading,message,offsetX,offsetY,isFinal=false){
 const pop=document.createElement('div');pop.className='error-popup'+(isFinal?' error-final':'');pop.style.zIndex=String(++popupDepth);pop.setAttribute('role','dialog');pop.setAttribute('aria-label',heading);
 const bar=document.createElement('div');bar.className='error-titlebar';
 const caption=document.createElement('span');caption.textContent=file;
 const dismiss=document.createElement('button');dismiss.type='button';dismiss.textContent='×';dismiss.className='error-dismiss';dismiss.setAttribute('aria-label','Skip the system check');dismiss.addEventListener('click',skipAboutSequence);
 bar.append(caption,dismiss);
 const body=document.createElement('div');body.className='error-body';
 const h=document.createElement('h2');h.textContent=heading;const p=document.createElement('p');p.textContent=message;body.append(h,p);
 if(isFinal){const proceed=document.createElement('button');proceed.type='button';proceed.className='proceed-button';proceed.textContent='Proceed anyway';proceed.addEventListener('click',skipAboutSequence);body.append(proceed);}
 pop.append(bar,body);errorLayer.append(pop);
 const maxX=Math.max(8,innerWidth-pop.offsetWidth-8),maxY=Math.max(65,innerHeight-pop.offsetHeight-90);
 pop.style.left=Math.min(maxX,Math.max(8,(innerWidth-pop.offsetWidth)/2+offsetX))+'px';
 pop.style.top=Math.min(maxY,Math.max(65,(innerHeight-pop.offsetHeight)/2+offsetY))+'px';
 makeDraggable(pop,bar);activeDialog=pop;if(isFinal)pop.querySelector('.proceed-button').focus();return pop;
}
const FINAL=['verify_human.exe','I am not a robot.','Checked twice. Just a person who likes data and likes making it look good.'];
function startAboutSequence(){
 clearSequence();aboutSeen=true;win.setAttribute('inert','');
 if(reducedMotion()){errorWindow(...FINAL,0,0,true);return;}
 delay(()=>errorWindow('scan_user.exe','Scan complete','Interests detected: data, design, beauty, culture, technology. Expected: one.',-110,-125),250);
 delay(()=>errorWindow('job_title.exe','Could not assign a job title','Tried: analyst, engineer, designer. All three partially matched.',95,-35),850);
 delay(()=>errorWindow('browser.exe','Too many tabs','Several of them are Streamlit apps she built herself.',-60,65),1450);
 delay(()=>errorWindow(...FINAL,0,0,true),2400);
}
function skipAboutSequence(){clearSequence();if(win.classList.contains('is-active'))win.focus({preventScroll:true});}

/* Dragging: popups, and the sticky note + polaroid on the desktop */
function makeDraggable(element,handle){
 let sx=0,sy=0,left=0,top=0,dragging=false;
 handle.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button,a,input,textarea')||innerWidth<=650)return;
  const r=element.getBoundingClientRect(),parent=element.offsetParent?element.offsetParent.getBoundingClientRect():{left:0,top:0};
  sx=e.clientX;sy=e.clientY;left=r.left-parent.left;top=r.top-parent.top;
  element.style.left=left+'px';element.style.top=top+'px';element.style.right='auto';element.style.bottom='auto';element.style.transform=element.classList.contains('desk-object')?'rotate(var(--r))':'none';element.style.margin='0';
  if(element.classList.contains('desk-object'))element.style.zIndex=String(++deskDepth);
  dragging=true;element.classList.add('is-dragging');handle.setPointerCapture(e.pointerId);
 });
 handle.addEventListener('pointermove',e=>{
  if(!dragging)return;
  element.style.left=(left+e.clientX-sx)+'px';element.style.top=Math.max(element.classList.contains('desk-object')?0:56,top+e.clientY-sy)+'px';
 });
 const stop=()=>{dragging=false;element.classList.remove('is-dragging');};
 handle.addEventListener('pointerup',stop);handle.addEventListener('pointercancel',stop);
}
document.querySelectorAll('[data-drag]').forEach(el=>makeDraggable(el,el));

document.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-open]');if(t)lastTrigger=t;},true);

/* flower wallpaper */
(()=>{const c=document.getElementById('pixels'),x=c.getContext('2d'),S=16,col=['#d9608c','#c2436f','#e4799f','#ffffff','#8faac2'];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let W,H,n,heat,mx=-999,my=-999;
const flowers=col.map(f=>{const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d');g.translate(32,32);g.fillStyle=f;
for(let p=0;p<5;p++){g.rotate(Math.PI*2/5);g.beginPath();g.ellipse(0,-17,10,14,0,0,7);g.fill()}
g.fillStyle=f==='#ffffff'?'#e4799f':'#fff6d8';g.beginPath();g.arc(0,0,8,0,7);g.fill();return s});
const shapes=['\u2665','\u2740','\u2740'].map(ch=>col.map(f=>{const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d');g.fillStyle=f;g.font='54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ch+'\uFE0E',32,35);return s}));
function size(){const r=devicePixelRatio||1;W=innerWidth;H=innerHeight;c.width=W*r;c.height=H*r;x.setTransform(r,0,0,r,0,0);n=Math.ceil(W/S);heat=new Float32Array(n*Math.ceil(H/S));draw(0)}
function draw(t){x.clearRect(0,0,W,H);
for(let i=0;i<heat.length;i++){const a=i%n,b=i/n|0,px=a*S+S/2,py=b*S+S/2,d=Math.hypot(px-mx,py-my);
if(d<180)heat[i]=Math.max(heat[i],1-d/180);heat[i]*=.965;const h=heat[i],w=(Math.sin(a*.22+t/1400)+Math.sin(b*.31-t/1900))/4+.5;
x.globalAlpha=.1+.2*w;x.fillStyle='#d9608c';x.fillRect(px-1,py-1,2,2);
if(h>.06){const s=8+h*16;x.globalAlpha=Math.min(1,h*1.2);x.save();x.translate(px,py);x.rotate(h*2.5+a);const k=(a*3+b)%col.length,q=(a*7+b*5)%4;x.drawImage(q===0?flowers[k]:shapes[q-1][k],-s/2,-s/2,s,s);x.restore()}}
x.globalAlpha=1}
let bits=[];addEventListener('click',e=>{if(still||e.target.closest('button,a,input,textarea,.card,.booth,.pin,.dock,.window,.topbar,.banner,[data-open]'))return;
for(let i=0;i<28;i++){const a=Math.random()*7,v=2+Math.random()*5;bits.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,r:a,l:1,k:i%col.length})}});
function burst(){bits=bits.filter(p=>p.l>0);for(const p of bits){p.x+=p.vx;p.y+=p.vy;p.vy+=.18;p.r+=.1;p.l-=.016;x.globalAlpha=Math.max(0,p.l);x.save();x.translate(p.x,p.y);x.rotate(p.r);x.drawImage(flowers[p.k],-11,-11,22,22);x.restore()}x.globalAlpha=1}
addEventListener('resize',size);size();if(!still){addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY});document.addEventListener('pointerleave',()=>{mx=my=-999});(function loop(t){draw(t);burst();requestAnimationFrame(loop)})(0)}})();

/* greeting and holiday banner */
(()=>{const d=new Date(),m=d.getMonth()+1,day=d.getDate(),hr=d.getHours();
let back=false;try{back=!!localStorage.getItem('visited');localStorage.setItem('visited','1')}catch(e){}
const time=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
const picks=back?['Welcome back','Good to see you again',time+', welcome back']:[time,'Hi there, come on in','Welcome to my desktop'];
const hi=document.createElement('p');hi.className='greet';hi.textContent=picks[Math.floor(Math.random()*picks.length)];
document.querySelector('.hello h1')?.before(hi);
const nov=new Date(d.getFullYear(),10,1).getDay(),turkey=1+((4-nov+7)%7)+21;
const hol=(m===12&&day>=15&&day<=26)?'Happy holidays':((m===12&&day>26)||(m===1&&day<=7))?'Happy New Year':(m===2&&day>=7&&day<=14)?'Happy Valentine\u2019s Day':m===3?'Happy Women\u2019s History Month':(m===6&&day>=16&&day<=19)?'Happy Juneteenth':(m===7&&day<=4)?'Happy Fourth of July':(m===10&&day>=18)?'Happy Halloween':(m===11&&day>=turkey-4&&day<=turkey+3)?'Happy Thanksgiving':'';
if(!hol)return;
const b=document.createElement('div');b.className='banner';b.setAttribute('role','status');
const s=document.createElement('span');s.textContent=hol+'! Thanks for stopping by.';
const x=document.createElement('button');x.type='button';x.textContent='\u00d7';x.setAttribute('aria-label','Close banner');x.onclick=()=>b.remove();
b.append(s,x);document.querySelector('.topbar').after(b)})();

projects.unshift(
{id:'continuity',file:'continuity.tsx',ext:'.tsx',name:'Continuity',category:'full stack',kind:'Healthcare web app',short:'Keeps track of medication refills and provider booking.',desc:'A healthcare app for medication refills and booking providers that I started at Emory Hacks. I did most of the development and my teammate did the design.',tags:['PostgreSQL','Tiger Cloud','Vercel'],link:'https://www.continuitynow.health',image:'images/pin_continuity.jpg',color:'blue'},
{id:'stickysort',file:'stickysort.py',ext:'.py',name:'StickySort',category:'full stack',kind:'Personal app',short:'My own task app, running on my computer.',desc:'I made this for myself to keep up with my tasks, and I host it on my own computer. It is a sticky-note kanban board that sorts notes into categories, and I designed it with people with ADHD in mind.',tags:['Flask','JavaScript'],image:'images/pin_stickysort.jpg',color:'pink'},
{id:'iadash',file:'wins_list.csv',ext:'.csv',name:'Invest Atlanta Dashboard',category:'geospatial',kind:'Internal dashboard',short:'A map-first view of project wins for my team.',desc:'An internal dashboard I am building for my team at Invest Atlanta that shows project wins on a map. It is private, so there is no link, and company data is not shown here.',tags:['CSV uploads','Mapping','Geocoding'],image:'images/pin_wins.jpg',color:'green'});
/* flip the project pins */
document.querySelectorAll('.pin[data-flip]').forEach(pin=>{const p=projects.find(q=>q.id===pin.dataset.flip);
const card=document.createElement('div');card.className='flip '+pin.className.split(' ')[1];
pin.replaceWith(card);pin.className='pin front';
const back=document.createElement('div');back.className='back';back.inert=true;
back.innerHTML=`<p>${p.short}</p><p class="tools">${p.tags.join(', ')}</p>${p.link?`<a href="${p.link}" target="_blank" rel="noopener noreferrer">${p.id==='fifa'?'view the poster':'open the live app'}</a>`:''}<button type="button">flip back</button>`;
card.append(pin,back);
const turn=on=>{card.classList.toggle('turned',on);back.inert=!on;pin.inert=on};
pin.addEventListener('click',()=>turn(true));back.querySelector('button').addEventListener('click',()=>turn(false))});
/* photo booth */
(()=>{const booth=document.querySelector('.booth');if(!booth)return;const pool=['desk','me-1','me-2','me-3','me-4'];let n=0;
const shoot=()=>{n+=3;booth.classList.remove('flash');void booth.offsetWidth;booth.classList.add('flash');
booth.querySelectorAll('img').forEach((img,i)=>img.src=`images/${pool[(n+i)%pool.length]}.jpg`)};
booth.addEventListener('click',shoot);booth.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();shoot()}})})();
/* to-do opens a message */
document.getElementById('hire')?.addEventListener('click',()=>{openSection('contact');
const s=document.getElementById('compose-subject'),b=document.getElementById('compose-body');
if(s)s.value='Full-time role';if(b)b.value='Hi Savannah, I saw your portfolio and would like to talk about a full-time role.'});

/* click sounds, made in the browser (no audio files) */
(()=>{
let ac,muted=false;try{muted=localStorage.getItem('muted')==='1'}catch(e){}
const btn=document.createElement('button');btn.id='sound';btn.type='button';
const label=()=>{btn.textContent=muted?'sound off':'sound on';btn.setAttribute('aria-pressed',String(!muted))};label();
document.body.appendChild(btn);
const tone=(f,t,d,type='sine',v=.12,end)=>{const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(end)o.frequency.exponentialRampToValueAtTime(end,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d)};
const sounds={
 pop:()=>tone(520,0,.09,'sine',.16,260),
 flip:()=>tone(300,0,.16,'triangle',.12,720),
 shutter:()=>{tone(1800,0,.03,'square',.05);tone(900,.07,.05,'square',.05)},
 chime:()=>[880,1175,1568].forEach((f,i)=>tone(f,i*.06,.25,'sine',.07))};
window.playSound=name=>{if(muted)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();sounds[name]();window.lastSound=name}catch(e){}};
document.addEventListener('click',e=>{const t=e.target;
 if(t.closest('#sound')){muted=!muted;try{localStorage.setItem('muted',muted?'1':'0')}catch(x){}label();playSound('pop');return}
 if(t.closest('.booth'))playSound('shutter');
 else if(t.closest('[data-flip], .flip, .flipped'))playSound('flip');
 else if(t.closest('button, a, [data-open], .film'))playSound('pop');
 else playSound('chime');
},true);
})();

/* full-size view of a project image */
(()=>{
const d=document.createElement('dialog');d.id='zoom';
d.innerHTML='<button type="button" aria-label="Close">close</button><img alt="">';document.body.appendChild(d);
d.addEventListener('click',e=>{if(e.target.tagName!=='IMG')d.close()});
document.querySelectorAll('.flip').forEach(card=>{const pin=card.querySelector('.pin'),p=projects.find(q=>q.id===pin.dataset.flip);if(!p||!p.image)return;
const b=document.createElement('button');b.type='button';b.className='see';b.textContent='see it bigger';
b.addEventListener('click',()=>{const i=d.querySelector('img');i.src=p.image;i.alt=p.name;d.showModal()});
const back=card.querySelector('.back');back.insertBefore(b,back.lastElementChild)});
})();

/* choose your player */
(()=>{
const mid=document.querySelector('.board .mid'),cards=[...document.querySelectorAll('.pins .flip')];
if(!mid||!cards.length)return;
const SK='#8a5236',SH='#76432b';
const heart=(x,y)=>`<path d="M${x} ${y+3}l-3-3a1.8 1.8 0 0 1 3-2a1.8 1.8 0 0 1 3 2z" fill="none" stroke="#d9a93e" stroke-width=".9"/>`;
const curls=(c,hi)=>{const pts=[[60,26,17],[43,30,13],[77,30,13],[35,43,11],[85,43,11],[33,57,11],[87,57,11],[36,70,10],[84,70,10],[50,22,11],[70,22,11],[42,80,7],[78,80,7]];
return pts.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')+pts.slice(0,9).map(([x,y,r])=>`<path d="M${x-r/2} ${y}q${r/4}-${r/2} ${r/2} 0t${r/2} 0" fill="none" stroke="${hi}" stroke-width="1.3"/>`).join('')};
const long=c=>`<path d="M60 13C36 13 31 34 32 58C32 76 27 88 33 97C41 102 49 96 48 88L72 88C71 96 79 102 87 97C93 88 88 76 88 58C89 34 84 13 60 13Z" fill="${c}"/>`;
const looks={
 sci:{hairBack:curls('#1d1310','#4a332a'),fringe:`<path d="M40 44C40 26 52 20 64 22C74 23 81 31 80 45C74 36 68 31 60 30C52 32 46 37 40 44Z" fill="#1d1310"/>`,top:'#f6efe2',detail:[92,99,106,113].map(y=>`<circle cx="60" cy="${y}" r="1.3" fill="#cdbf9f"/>`).join(''),legs:'#24201f',glasses:''},
 ana:{hairBack:long('#171011'),fringe:`<path d="M40 48C39 27 50 20 64 21C55 27 46 34 40 48ZM64 21C76 22 82 32 81 48C77 36 72 28 64 21Z" fill="#171011"/>`,top:'#1f1b1d',detail:'',legs:'#3d3a45',glasses:`<g fill="none" stroke="#141010" stroke-width="2"><rect x="44.5" y="42" width="13" height="10" rx="3"/><rect x="62.5" y="42" width="13" height="10" rx="3"/><path d="M57.5 45h5"/></g><path d="M75.5 45h5M39.5 45h5" stroke="#d9a93e" stroke-width="2"/>`},
 dev:{hairBack:long('#7a3a24'),fringe:`<path d="M40 48C39 27 50 20 62 21C76 21 82 32 81 48C74 35 66 29 56 28C50 33 45 39 40 48Z" fill="#7a3a24"/>`,top:'#9db4dd',detail:`<path d="M47 90L56 90L60 108L64 90L73 90L72 120L48 120Z" fill="#232c47"/><path d="M52 86l8 8l8-8" fill="none" stroke="#7f98c6" stroke-width="2"/>`,legs:'#1f2438',glasses:''}};
const props={
 sci:`<g class="prop"><rect x="66" y="98" width="30" height="24" rx="3" fill="#fff" stroke="#2b2320" stroke-width="1.6"/><g fill="#c24370"><circle class="dot" cx="73" cy="115" r="2"/><circle class="dot" cx="79" cy="111" r="2"/><circle class="dot" cx="83" cy="113" r="2"/><circle class="dot" cx="89" cy="104" r="2"/></g><path d="M71 118L91 103" stroke="#8fa8c4" stroke-width="1.4"/></g>`,
 ana:`<g class="prop"><rect x="66" y="96" width="30" height="28" rx="3" fill="#fffdf8" stroke="#2b2320" stroke-width="1.6"/><rect x="76" y="93" width="10" height="5" rx="2" fill="#2b2320"/><g><rect class="col" x="71" y="110" width="5" height="10" fill="#8fa8c4"/><rect class="col" x="79" y="105" width="5" height="15" fill="#a9b89a"/><rect class="col" x="87" y="101" width="5" height="19" fill="#c24370"/></g></g>`,
 dev:`<g class="prop"><path d="M42 102h36v22H42z" fill="#d9d5de" stroke="#2b2320" stroke-width="1.6"/><path d="M36 124h48l-3 5H39z" fill="#b9b3c2" stroke="#2b2320" stroke-width="1.4"/><circle cx="60" cy="113" r="3" fill="#c24370"/></g>`};
const sim=k=>{const l=looks[k];return `<svg viewBox="0 0 120 180" aria-hidden="true">
<ellipse class="shadow" cx="60" cy="172" rx="28" ry="5" fill="#4a352030"/>
<g class="body"><g class="marker"><g fill="#c24370">${[0,72,144,216,288].map(a=>`<ellipse cx="60" cy="3.5" rx="2.6" ry="4" transform="rotate(${a} 60 8)"/>`).join('')}</g><circle cx="60" cy="8" r="2.2" fill="#f7d77a"/></g>
<path d="M50 122h9l-2 44h-9zM61 122h9l2 44h-9z" fill="${l.legs}"/><path d="M45 164h13v7H45zM62 164h13v7H62z" rx="3" fill="#2b2320"/>
<g class="head1">${l.hairBack}</g>
<path d="M55 68h10v18H55z" fill="${SH}"/>
<path d="M45 88Q60 80 75 88L72 124H48Z" fill="${l.top}"/>${l.detail}
<path d="M53 83Q60 92 67 83" fill="none" stroke="#d9a93e" stroke-width=".8"/>${heart(60,89)}
<g class="arm left"><path d="M47 89Q37 100 38 118" fill="none" stroke="${l.top}" stroke-width="9" stroke-linecap="round"/><circle cx="38" cy="121" r="4.5" fill="${SK}"/></g>
<g class="arm right"><path d="M73 89Q83 100 80 112" fill="none" stroke="${l.top}" stroke-width="9" stroke-linecap="round"/><circle cx="80" cy="115" r="4.5" fill="${SK}"/></g>
<g class="head2"><ellipse cx="60" cy="50" rx="21" ry="24" fill="${SK}"/>${l.fringe}
<g class="eyes"><ellipse cx="51" cy="47" rx="3" ry="3.6" fill="#1c100c"/><ellipse cx="69" cy="47" rx="3" ry="3.6" fill="#1c100c"/><circle cx="52" cy="45.8" r="1" fill="#fff"/><circle cx="70" cy="45.8" r="1" fill="#fff"/></g>
<path d="M46 40q5-3 10 0M64 40q5-3 10 0" fill="none" stroke="#24130d" stroke-width="1.5"/>
<path d="M59 51q-2 6 2 6" fill="none" stroke="${SH}" stroke-width="1.4"/>
<ellipse cx="47" cy="57" rx="4" ry="2.4" fill="#c2556155"/><ellipse cx="73" cy="57" rx="4" ry="2.4" fill="#c2556155"/>
<path d="M51 61Q60 72 69 61Z" fill="#fff" stroke="#a8324f" stroke-width="2.2" stroke-linejoin="round"/>${l.glasses}</g>
${props[k]}</g></svg>`};
const players=[
 {k:'sci',role:'data scientist',ids:['airlines','fifa','freshfood'],say:['Led a 4-person team on flight delays.','AUC around 0.66 on that model.','5 priority areas for World Cup 2026.']},
 {k:'ana',role:'data analyst',ids:['iadash','freshfood','airlines'],say:['211 census tracts mapped.','8,000+ records.','53 tracts flagged.']},
 {k:'dev',role:'developer',ids:['continuity','stickysort','iadash'],say:['Built at Emory Hacks.','Tracks medication refills.','StickySort runs on my computer.']}];
const wrap=document.createElement('div');wrap.className='chooser';
wrap.innerHTML='<b>choose your player</b><div class="sims">'+players.map(p=>`<button type="button" class="sim ${p.k}" data-k="${p.k}" aria-pressed="false"><span class="say" aria-live="polite"></span>${sim(p.k)}<span class="role">${p.role}</span></button>`).join('')+'</div>';
const deck=document.createElement('div');deck.className='pins featured deck';
mid.querySelector('.hello').after(wrap,deck);
cards.forEach(c=>deck.appendChild(c));
mid.querySelectorAll('.pins:not(.deck)').forEach(e=>e.remove());
const idOf=c=>c.querySelector('.pin').dataset.flip;
const choose=(p,talk)=>{
 wrap.querySelectorAll('.sim').forEach(b=>{const on=b.dataset.k===p.k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));if(!on){b.querySelector('.say').textContent='';b.classList.remove('act')}});
 cards.forEach(c=>{const i=p.ids.indexOf(idOf(c));c.hidden=i<0;c.style.order=i;c.classList.remove('turned');c.querySelector('.front').inert=false;c.querySelector('.back').inert=true;
  if(i>=0){c.classList.remove('deal');void c.offsetWidth;c.classList.add('deal')}});
 if(!talk)return;
 const b=wrap.querySelector('.sim.'+p.k),s=b.querySelector('.say');p.n=((p.n??-1)+1)%p.say.length;s.textContent=p.say[p.n];
 b.classList.remove('act');void b.offsetWidth;b.classList.add('act');clearTimeout(p.t);p.t=setTimeout(()=>{s.textContent='';b.classList.remove('act')},2800)};
wrap.addEventListener('click',e=>{const b=e.target.closest('.sim');if(b)choose(players.find(p=>p.k===b.dataset.k),true)});
choose(players[0],false);
/* idle: every so often one of them waves or looks around */
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{const l=[...wrap.querySelectorAll('.sim:not(.act)')],b=l[Math.random()*l.length|0];if(!b)return;const c=Math.random()<.5?'wave':'look';b.classList.add(c);setTimeout(()=>b.classList.remove(c),1600)},3200);
})();

/* 3D players (three.js). The flat drawings stay if WebGL is missing. */
(()=>{
if(!window.THREE)return;const T=THREE,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sims=[];let mx=0;
addEventListener('pointermove',e=>mx=(e.clientX/innerWidth-.5)*2);
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o});
const add=(p,g,m,x=0,y=0,z=0,s)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);if(s)o.scale.set(...s);p.add(o);return o};
const ball=(r,n=24)=>new T.SphereGeometry(r,n,n);
const cap=(r,l)=>new T.CapsuleGeometry(r,l,6,16);
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
const looks={sci:{hair:0x1d1310,style:'curly',top:0xf6efe2,legs:0x24201f},ana:{hair:0x17100f,style:'long',top:0x211d1f,legs:0x3d3a45},dev:{hair:0x7a3a24,style:'long',top:0x9db4dd,legs:0x1f2438}};
function character(k){
 const l=looks[k],root=new T.Group(),body=new T.Group();root.add(body);
 const skin=mat(0x8a5236,{roughness:.6}),shade=mat(0x6f3f28),hair=mat(l.hair,{roughness:.55,side:T.DoubleSide}),top=mat(l.top),legs=mat(l.legs),dark=mat(0x2b2320),gold=mat(0xd9a93e,{metalness:.6,roughness:.35}),pink=mat(0xc24370),white=mat(0xffffff);
 for(const x of[-.17,.17]){add(body,cap(.12,.62),legs,x,.55,0);add(body,ball(.15),dark,x,.13,.07,[1,.7,1.45])}
 add(body,new T.CylinderGeometry(.27,.36,.72,24),top,0,1.3,0,[1,1,.75]);
 add(body,ball(.265),top,0,1.6,0,[1.1,.45,.74]);
 add(body,new T.CylinderGeometry(.11,.12,.25,16),shade,0,1.78,0);
 if(k==='sci')for(let i=0;i<4;i++)add(body,ball(.025,8),mat(0xbfae8a),0,1.55-i*.15,.22+i*.018);
 if(k==='dev'){const v=mat(0x232c47);add(body,new T.CylinderGeometry(.285,.37,.6,24),v,0,1.24,0,[1.01,1,.77]);const s=new T.Shape();s.moveTo(-.12,0);s.lineTo(.12,0);s.lineTo(0,-.28);add(body,new T.ShapeGeometry(s),top,0,1.55,.245)}
 const chain=add(body,new T.TorusGeometry(.14,.008,6,32,Math.PI),gold,0,1.72,.17);chain.rotation.z=Math.PI;chain.rotation.x=.55;
 for(const x of[-.022,.022])add(body,ball(.03,10),gold,x,1.56,.25);add(body,new T.ConeGeometry(.047,.06,12),gold,0,1.52,.25).rotation.z=Math.PI;
 const arms=[-1,1].map(d=>{const a=new T.Group();a.position.set(d*.34,1.6,0);body.add(a);add(a,cap(.085,.48),top,0,-.3,0);add(a,ball(.095),skin,0,-.66,0);a.rotation.z=d*.2;return a});
 const head=new T.Group();head.position.set(0,1.85,0);body.add(head);
 const Y=.48,R=.6;add(head,ball(R,40),skin,0,Y,0);
 const face=(x,y,out=0)=>Math.sqrt(Math.max(0,R*R-x*x-(y-Y)*(y-Y)))+out;
 const eyes=[-.2,.2].map(x=>{const g=new T.Group();g.position.set(x,.5,face(x,.5,-.015));head.add(g);add(g,ball(.075),mat(0x1c100c,{roughness:.2}),0,0,0,[1,1.2,.6]);add(g,ball(.022,8),white,.025,.035,.045);return g});
 for(const x of[-.2,.2]){const b=add(head,new T.TorusGeometry(.11,.016,8,20,Math.PI*.6),mat(0x24130d),x,.56,face(x,.66,.005));b.rotation.z=Math.PI*.2}
 add(head,ball(.05,12),shade,0,.38,face(0,.38),[1,.8,.7]);
 for(const x of[-.3,.3])add(head,ball(.085,12),mat(0xc25561,{transparent:true,opacity:.45}),x,.33,face(x,.33,-.02),[1,.6,.3]);
 const half=new T.Shape();half.absarc(0,0,.14,Math.PI,Math.PI*2);half.closePath();
 const mz=face(0,.2,.025);add(head,new T.ShapeGeometry(half,24),white,0,.25,mz);
 const lip=mat(0xa8324f,{roughness:.35});add(head,new T.TorusGeometry(.14,.022,8,28,Math.PI),lip,0,.25,mz).rotation.z=Math.PI;add(head,cap(.02,.27),lip,0,.25,mz).rotation.z=Math.PI/2;
 if(l.style==='curly'){let n=7;const rnd=()=>(n=(n*16807)%2147483647)/2147483647;
  for(let i=0;i<420;i++){const u=rnd()*2-1,a=rnd()*Math.PI*2,s=Math.sqrt(1-u*u),x=s*Math.cos(a)*.68,y=u*.68,z=s*Math.sin(a)*.68-.04;
   if(z>.12&&y<.4)continue;if(y<-.45&&z>-.2&&Math.abs(x)<.45)continue;add(head,ball(.11+rnd()*.07,10),hair,x*1.06,y+Y+.03,z)}
  for(let i=0;i<90;i++){const d=rnd()<.5?-1:1,y=Y-.2-rnd()*.6;add(head,ball(.11+rnd()*.06,10),hair,d*(.45+rnd()*.3),y,-.3+rnd()*.35)}
 }else{
  /* smooth side-parted hair: a cap with its own hairline, then length behind */
  const wavy=true,side=1,g=new T.PlaneGeometry(1,1,96,32),P=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<P.count;i++){const az=(uv.getX(i)-.5)*Math.PI*2,c=Math.cos(az),x=Math.sin(az),t=1-uv.getY(i);
   const front=.47-.42*Math.pow(x-side*.34,2),m=Math.min(1,Math.max(0,(c-.1)/.6)),yl=-.3+(front+.3)*m*m*(3-2*m);
   const th=t*Math.acos(Math.max(-1,Math.min(1,yl/.648))),r=.648;
   P.setXYZ(i,r*Math.sin(th)*x,r*Math.cos(th),r*Math.sin(th)*c)}
  g.computeVertexNormals();add(head,g,hair,0,Y,-.005);
  const open=Math.PI*.42,wave=(geo,amp)=>{const q=geo.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),f=1+(wavy?amp*Math.sin(y*17+Math.atan2(x,z)*4)*Math.min(1,.5-y):0);q.setXYZ(i,x*f,y,z*f)}geo.computeVertexNormals();return geo};
  add(head,wave(new T.CylinderGeometry(.645,wavy?.76:.68,1,64,28,true,open,Math.PI*2-open*2),.07),hair,0,Y-.66+.16,-.03,[1,1,.82]);
  for(const d of[-1,1]){const q=new T.CylinderGeometry(.13,wavy?.09:.07,.95,20,24);add(head,wave(q,.3),hair,d*.57,Y-.62,.08,[.9,1,.75]);add(head,ball(.13),hair,d*.57,Y-.15,.08,[.9,1,.75])}
 }
 if(k==='ana'){const f=mat(0x0f0c0c,{roughness:.3}),z=face(.2,.5,.035);for(const x of[-.2,.2]){for(const y of[.61,.41])add(head,box(.28,.03,.03),f,x,y,z);for(const d of[-.14,.14])add(head,box(.03,.23,.03),f,x+d,.51,z)}
  add(head,box(.1,.025,.025),f,0,.53,z);for(const d of[-1,1])add(head,box(.2,.035,.03),gold,d*.42,.52,z-.07).rotation.y=d*.75}
 const prop=new T.Group();prop.position.set(.2,1.12,.45);body.add(prop);
 if(k==='sci'){add(prop,box(.5,.38,.04),dark);add(prop,box(.45,.33,.01),white,0,0,.025);[[-.14,-.09],[-.05,0],[.03,-.02],[.14,.1]].forEach(p=>add(prop,ball(.03,8),pink,p[0],p[1],.04))}
 if(k==='ana'){add(prop,box(.46,.5,.04),mat(0xfffdf8));add(prop,box(.16,.07,.06),dark,0,.26,0);prop.bars=[[-.12,.14,0x8fa8c4],[0,.23,0xa9b89a],[.12,.32,0xc24370]].map(([x,h,c])=>{const g=new T.Group();g.position.set(x,-.18,.04);prop.add(g);add(g,box(.08,h,.03),mat(c),0,h/2,0);return g})}
 if(k==='dev'){prop.position.set(0,1.02,.5);add(prop,box(.66,.04,.4),mat(0xb9b3c2),0,-.06,0);const s=add(prop,box(.66,.42,.035),mat(0xd9d5de),0,.14,.2);s.rotation.x=.18;add(prop,ball(.045,12),pink,0,.15,.24);arms.forEach((a,i)=>a.rotation.set(-.85,0,(i?-1:1)*.08))}
 const marker=new T.Group();marker.position.set(0,3.32,0);root.add(marker);
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(marker,ball(.085,12),pink,Math.cos(a)*.11,Math.sin(a)*.11,0,[1,1,.5])}add(marker,ball(.065,12),mat(0xf7d77a),0,0,.05);
 return{root,body,head,arms,eyes,prop,marker,base:arms.map(a=>a.rotation.clone())};
}
const mount=(btn,i)=>{
 let r;try{r=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){return}
 r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(120,150);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,120/150,.1,50);cam.position.set(0,2.2,7.7);cam.lookAt(0,1.72,0);
 scene.add(new T.HemisphereLight(0xfff6f0,0x9a6a70,2.1));const sun=new T.DirectionalLight(0xffffff,1.6);sun.position.set(3,5,5);scene.add(sun);
 const c=character(btn.dataset.k);scene.add(c.root);
 const sh=add(scene,new T.CircleGeometry(.6,32),new T.MeshBasicMaterial({color:0x4a3520,transparent:true,opacity:.16}),0,.02,0);sh.rotation.x=-Math.PI/2;
 r.domElement.setAttribute('aria-hidden','true');btn.querySelector('svg').replaceWith(r.domElement);
 sims.push({btn,r,scene,cam,c,i,act:0,was:false});
};
document.querySelectorAll('.sim').forEach(mount);
window.mountSim=mount;
const draw=ms=>{const t=ms/1000;
 for(let j=sims.length-1;j>=0;j--)if(!sims[j].btn.isConnected){sims[j].r.dispose();sims[j].r.forceContextLoss();sims.splice(j,1)}
 for(const s of sims){const{c,btn,i}=s,on=btn.classList.contains('on'),act=btn.classList.contains('act');
 if(act&&!s.was)s.act=t;s.was=act;
 const p=act?t-s.act:9,wave=act||btn.classList.contains('wave'),look=btn.classList.contains('look');
 const jump=p<1.1?Math.abs(Math.sin(p*Math.PI/.55))*.3:0;
 c.body.position.y=jump+(still?0:Math.sin(t*2.4+i*2)*.02);
 c.root.rotation.y=p<.9?(1-Math.pow(1-p/.9,3))*Math.PI*2:(still?0:Math.sin(t*.7+i*1.9)*.18+mx*.1);
 c.head.rotation.y=look?Math.sin(t*4)*.5:mx*.14;c.head.rotation.z=still?0:Math.sin(t*1.3+i)*.05;
 const blink=!still&&((t+i*1.3)%4)<.12?.12:1;c.eyes.forEach(e=>e.scale.y=blink);
 c.arms.forEach((a,j)=>a.rotation.copy(c.base[j]));
 if(wave){const a=c.arms[0];a.rotation.set(0,0,-2.45+Math.sin(t*14)*.3)}
 c.prop.position.z=btn.dataset.k==='dev'?.5:.45;c.prop.rotation.z=act?Math.sin(t*10)*.08:0;
 if(btn.dataset.k==='dev'&&act){const a=c.arms[1];a.rotation.x=-.85+Math.sin(t*30)*.14}
 if(c.prop.bars)c.prop.bars.forEach((b,j)=>b.scale.y=act?.3+Math.abs(Math.sin(p*5+j))*.9:1);
 c.marker.visible=on;c.marker.rotation.y=t*2.2;c.marker.position.y=3.32+jump+Math.sin(t*3)*.05;
 s.r.render(s.scene,s.cam)}};
if(still){const once=()=>requestAnimationFrame(draw);once();document.addEventListener('click',()=>setTimeout(once,50))}
else{const loop=ms=>{draw(ms);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
window.sims3d=sims.length;
})();

/* one of the players on each window */
(()=>{
const box=document.getElementById('window-content');if(!box)return;
const spots={
 experience:{k:'ana',at:'.experience-page>h2',say:['1,800+ Excel records in one place.','53 food-access areas found.']},
 projects:{k:'dev',at:'.browser-heading',say:['Continuity started at Emory Hacks.','StickySort runs on my computer.']},
 skills:{k:'sci',at:'.skills-page>h2',say:['Python, SQL, pandas.','XGBoost for flight delays.']},
 contact:{k:'dev',at:'.compose',say:['I\u2019m looking for a full-time role.','Send me a note!']}};
const names={sci:'data scientist',ana:'data analyst',dev:'developer'};
const decorate=()=>{
 for(const [id,o] of Object.entries(spots)){
  const at=box.querySelector(o.at);if(!at||box.querySelector('.page-sim'))continue;
  const b=document.createElement('button');b.type='button';b.className='sim page-sim on-'+id;b.dataset.k=o.k;b.setAttribute('aria-label',names[o.k]+' avatar');
  b.innerHTML='<span class="say" aria-live="polite"></span><svg></svg>';
  if(id==='contact')at.before(b);else at.after(b);
  window.mountSim?.(b,o.k==='ana'?1:o.k==='dev'?2:0);
  let n=0,t;const talk=()=>{b.querySelector('.say').textContent=o.say[n++%o.say.length];b.classList.remove('act');void b.offsetWidth;b.classList.add('act');clearTimeout(t);t=setTimeout(()=>{b.querySelector('.say').textContent='';b.classList.remove('act')},2800)};
  b.addEventListener('click',talk);
  b.classList.add('wave');setTimeout(()=>b.classList.remove('wave'),1600);
 }};
new MutationObserver(decorate).observe(box,{childList:true});decorate();
const hint=document.getElementById('projects-template')?.content.querySelector('.sidebar-hint');
if(hint)hint.textContent='Click a project to see the details.';
const live=box.querySelector('.sidebar-hint');if(live)live.textContent='Click a project to see the details.';
})();
