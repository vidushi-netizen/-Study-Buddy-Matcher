(()=>{'use strict';
const KEY='studyBuddyAccountsV1',ACTIVE='studyBuddyActiveAccountV1',DATA='studyBuddyFinalV1';
const form=document.querySelector('#loginForm'),notice=document.querySelector('#notice'),nameInput=document.querySelector('#nickname'),pinInput=document.querySelector('#pin');
const createButton=document.querySelector('#createLogin'),forgetButton=document.querySelector('#forgetLogin');
if(!form||!notice)return;
const accounts=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};
function tell(text,ok=false){notice.textContent=text;notice.style.color=ok?'#315c45':'#9b5948'}
function updateOpener(name){
  try{
    const w=window.opener;if(!w||w.closed)return;
    const btn=w.document.querySelector('#loginButton');
    if(btn){btn.textContent=`✓ ${name}`;btn.classList.add('login-confirmed');btn.setAttribute('aria-label',`Signed in locally as ${name}`);}
    const state=JSON.parse(w.localStorage.getItem(DATA)||'{}'),list=w.document.querySelector('#leaderboardList');
    if(!list)return;
    const learners=(state.students||[]).map(s=>({name:s.name,id:String(s.id||'').replace(/[^a-z0-9]/gi,'').slice(-6).toUpperCase()||'LOCAL',points:(s.scores||[]).reduce((n,x)=>n+(Number(x.score)||0),0)+(s.goals||[]).filter(g=>g.done).length*2}));
    learners.push({name:'Demo learner',id:'DEMO01',points:18},{name:'Practice pal',id:'DEMO02',points:14});
    list.innerHTML=learners.sort((a,b)=>b.points-a.points).slice(0,5).map(x=>`<li class="${x.name.toLowerCase()===name.toLowerCase()?'login-highlight':''}"><span><b>${escapeText(x.name)}</b><small>Demo ID: ${x.id}</small></span><b>${x.points} demo points</b></li>`).join('');
    let note=w.document.querySelector('#leaderboardPrivacyNote');
    if(!note){note=w.document.createElement('p');note.id='leaderboardPrivacyNote';note.className='tiny';list.after(note)}
    note.textContent='Demo IDs are local learner labels, not contact details. For student privacy, do not show phone numbers, emails, or other personal contact information on a leaderboard.';
    let style=w.document.querySelector('#loginHighlightStyle');if(!style){style=w.document.createElement('style');style.id='loginHighlightStyle';style.textContent='.login-confirmed{background:#dcebdd!important;color:#214d36!important;border:2px solid #6f9c73!important}.login-highlight{background:#fff2cc;border-radius:10px;padding:10px;outline:2px solid #d5aa4a}.login-highlight small{display:block;color:#52675a;font-size:.8em}';w.document.head.append(style)}
  }catch(error){console.warn('Could not update the parent app view:',error)}
}
function escapeText(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showSignedIn(name){form.querySelectorAll('label,#createLogin,.primary').forEach(el=>el.hidden=true);if(forgetButton)forgetButton.hidden=false;tell(`You’re signed in as ${name}. Your local demo login is saved on this browser.`,true);updateOpener(name)}
const existingSession=localStorage.getItem(ACTIVE);if(existingSession)showSignedIn(existingSession);
function signIn(create){const name=nameInput.value.trim(),pin=pinInput.value;if(name.length<2||pin.length<4||pin.length>8){tell('Use a nickname (2+ characters) and a demo PIN of 4–8 characters.');return}const list=accounts(),existing=list.find(a=>a.name.toLowerCase()===name.toLowerCase());if(create&&existing){tell('That nickname already has a demo profile. Try logging in.');return}if(!create&&(!existing||existing.pin!==pin)){tell('No matching local demo profile. Choose “Create local demo profile” first.');return}try{if(create){list.push({name,pin});localStorage.setItem(KEY,JSON.stringify(list))}localStorage.setItem(ACTIVE,name);showSignedIn(name)}catch{tell('Could not save this demo login in browser storage.')}}
form.addEventListener('submit',e=>{e.preventDefault();signIn(false)});createButton?.addEventListener('click',()=>signIn(true));forgetButton?.addEventListener('click',()=>{try{localStorage.removeItem(KEY);localStorage.removeItem(ACTIVE);form.querySelectorAll('label,#createLogin,.primary').forEach(el=>el.hidden=false);forgetButton.hidden=true;if(nameInput)nameInput.value='';if(pinInput)pinInput.value='';tell('Saved demo login removed. You can create a new local profile.',true);updateOpener('')}catch{tell('Could not clear the saved demo login.')}});
})();
