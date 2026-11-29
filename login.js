(()=>{'use strict';
const KEY='studyBuddyAccountsV1',ACTIVE='studyBuddyActiveAccountV1';
const form=document.querySelector('#loginForm'),notice=document.querySelector('#notice'),nameInput=document.querySelector('#nickname'),pinInput=document.querySelector('#pin');
const createButton=document.querySelector('#createLogin'),forgetButton=document.querySelector('#forgetLogin');
if(!form||!notice)return;
const accounts=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};
function tell(text,ok=false){notice.textContent=text;notice.style.color=ok?'#315c45':'#9b5948'}
function showSignedIn(name){
  form.querySelectorAll('label,#createLogin,.primary').forEach(el=>el.hidden=true);
  if(forgetButton)forgetButton.hidden=false;
  tell(`You’re already signed in as ${name}. You only need to log in once on this browser.`,true);
}
const existingSession=localStorage.getItem(ACTIVE);
if(existingSession){showSignedIn(existingSession)}else{
  const saved=accounts().find(a=>a.name===localStorage.getItem(ACTIVE));
  if(saved)showSignedIn(saved.name);
}
function signIn(create){
  const name=nameInput.value.trim(),pin=pinInput.value;
  if(name.length<2||pin.length<4||pin.length>8){tell('Use a nickname (2+ characters) and a demo PIN of 4–8 characters.');return}
  const list=accounts(),existing=list.find(a=>a.name.toLowerCase()===name.toLowerCase());
  if(create&&existing){tell('That nickname already has a demo profile. Try logging in.');return}
  if(!create&&(!existing||existing.pin!==pin)){tell('No matching local demo profile. Choose “Create local demo profile” first.');return}
  try{if(create){list.push({name,pin});localStorage.setItem(KEY,JSON.stringify(list))}localStorage.setItem(ACTIVE,name);showSignedIn(name)}catch{tell('Could not save this demo login in browser storage.')}
}
form.addEventListener('submit',e=>{e.preventDefault();signIn(false)});
createButton?.addEventListener('click',()=>signIn(true));
forgetButton?.addEventListener('click',()=>{try{localStorage.removeItem(KEY);localStorage.removeItem(ACTIVE);form.querySelectorAll('label,#createLogin,.primary').forEach(el=>el.hidden=false);forgetButton.hidden=false;if(nameInput)nameInput.value='';if(pinInput)pinInput.value='';tell('Saved demo login removed. You can create a new local profile.',true)}catch{tell('Could not clear the saved demo login.')}});
})();
