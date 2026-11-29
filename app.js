(()=>'use strict';
const ACCOUNT_KEY='studyBuddyAccountsV1',SESSION_KEY='studyBuddyActiveAccountV1',screen=document.querySelector('#loginScreen'),button=document.querySelector('#accountButton'),nameInput=document.querySelector('#accountName'),pinInput=document.querySelector('#accountPin'),notice=document.querySelector('#accountNotice'),form=document.querySelector('#accountForm');
if(!screen||!button||!form)return;
const accountList=()=>{try{return JSON.parse(localStorage.getItem(ACCOUNT_KEY)||'[]')}catch{return[]}};
const activeName=()=>{try{return localStorage.getItem(SESSION_KEY)||''}catch{return''}};
const notify=(text,ok=false)=>{if(notice){notice.textContent=text;notice.style.color=ok?'#315c45':'#a45d4d'}};
function syncAccount(){const name=activeName();button.textContent=name?`★ ${name}`:'Log in';const logout=document.querySelector('#logoutAccount');if(logout)logout.hidden=!name;if(name){nameInput.value=name;notify('You are logged in on this device.',true)}}
function openLogin(){screen.hidden=false;document.body.classList.add('login-open');requestAnimationFrame(()=>nameInput.focus())}
function closeLogin(){screen.hidden=true;document.body.classList.remove('login-open');button.focus()}
button.addEventListener('click',openLogin);document.querySelector('#closeLogin')?.addEventListener('click',closeLogin);screen.addEventListener('click',event=>{if(event.target===screen)closeLogin()});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!screen.hidden)closeLogin()});
form.addEventListener('submit',event=>{event.preventDefault();const name=nameInput.value.trim(),pin=pinInput.value.trim(),account=accountList().find(item=>item.name.toLowerCase()===name.toLowerCase());if(!account){notify('Account not found. Create a demo account first.');return}if(account.pin!==pin){notify('That nickname and PIN do not match.');pinInput.select();return}try{localStorage.setItem(SESSION_KEY,name)}catch{}syncAccount();notify(`Welcome back, ${name}!`,true);pinInput.value='';setTimeout(closeLogin,650)});
document.querySelector('#createAccount')?.addEventListener('click',()=>{const name=nameInput.value.trim(),pin=pinInput.value.trim();if(name.length<2||pin.length<4){notify('Enter a nickname and a 4–8 character demo PIN.');return}const accounts=accountList();if(accounts.some(item=>item.name.toLowerCase()===name.toLowerCase())){notify('That nickname already has an account. Use Log in.');return}accounts.push({name,pin});try{localStorage.setItem(ACCOUNT_KEY,JSON.stringify(accounts));localStorage.setItem(SESSION_KEY,name)}catch{notify('Browser storage is unavailable.');return}syncAccount();notify(`Account created for ${name}!`,true);pinInput.value='';setTimeout(closeLogin,650)});
document.querySelector('#logoutAccount')?.addEventListener('click',()=>{try{localStorage.removeItem(SESSION_KEY)}catch{}syncAccount();notify('Logged out. You can log in again.',true)});
syncAccount();
})();
