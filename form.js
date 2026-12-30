// Shared by /feedback/ and /bug/. The game opens them as /bug/?v=0.2.5&on=web (or on=windows), so nobody is asked for either.
// Before they go online: SEND_TO gets the address of our receiver, and game.js gets the game's name. KIT is the sign-up form the website already uses.
// Without this script nothing can be sent, and nothing typed gets into the page's address: the buttons start switched off and method="dialog" goes nowhere.
{
const SEND_TO='https://play-logs.playinstigator.workers.dev/form';
const KIT='https://app.kit.com/forms/9221385/subscriptions';
const drawing=location.protocol==='file:'; // opened from the disk: every screen can be looked at, nothing is sent
const $=s=>document.querySelector(s),p=new URLSearchParams(location.search);
const v=/^\d{1,3}(\.\d{1,3}){2}$/.test(p.get('v')||'')?p.get('v'):'',on=['web','windows'].includes(p.get('on'))?p.get('on'):'';
const ua=navigator.userAgent,browser=on==='windows'?'':/Edg\//.test(ua)?'Edge':/OPR\//.test(ua)?'Opera':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'';
const what=[(v||on==='windows')&&'game version',browser&&'browser'].filter(Boolean),facts=[v,browser||on==='windows'&&'the Windows download'].filter(Boolean);
$('#auto').textContent=`We'll also get your ${what.join(' and ')}: ${facts.join(', ')}.`;
$('#auto').hidden=!facts.length;
if($('#where'))$('#where').hidden=!!on;
const form=$('#form'),keep='form '+form.dataset.form,err=$('#err'),empty=err.textContent,button=$('#form button');
// What is typed stays in this tab until it is sent, so a reload loses nothing. A browser may forbid that: then the page works without it.
const read=()=>{const {website,...answers}=Object.fromEntries(new FormData(form));return [website,answers]};
try{for(const [k,v] of Object.entries(JSON.parse(sessionStorage.getItem(keep))||{}))for(const x of form.elements)if(x.name===k)x.type==='radio'?x.checked=x.value===v:x.value=v}catch{}
form.oninput=()=>{try{sessionStorage.setItem(keep,JSON.stringify(read()[1]))}catch{}};
form.onsubmit=async e=>{e.preventDefault();
  const boxes=[...form.querySelectorAll('textarea')],need=boxes.filter(t=>t.required);
  err.textContent=empty;err.hidden=(need.length?need:boxes).some(t=>t.value.trim());
  if(!err.hidden)return boxes[0].focus();
  if(!drawing){
    button.disabled=true;button.textContent='Sending';
    try{
      if(!SEND_TO)throw 'no address yet';
      const [website,answers]=read(); // website is the box players don't see: the receiver refuses a form that has something in it
      // Goes as plain text, so the browser asks the receiver nothing first.
      const r=await fetch(SEND_TO,{method:'POST',signal:AbortSignal.timeout(15000),body:JSON.stringify({form:form.dataset.form,v,on,browser,website,answers})});
      if(!r.ok)throw r.status}
    catch{err.textContent="It didn't send. Your words are still here, so please try again.";err.hidden=false;return}
    finally{button.disabled=false;button.textContent='Send'}}
  form.reset();try{sessionStorage.removeItem(keep)}catch{}
  $('#ask').hidden=true;$('#sent').hidden=false;scrollTo(0,0);$('#sent h1').focus()};
const join=$('#join'),oops=$('#joinerr'),go=$('#join button');
join.onsubmit=async e=>{e.preventDefault();const say=t=>{oops.textContent=t;oops.hidden=false};
  oops.hidden=true;if(!$('#email').value||!$('#email').checkValidity()){say('Check your email address first.');return $('#email').focus()}
  if(!drawing){
    go.disabled=true;
    try{ // the same call Kit's own box makes, with only the email address in it
      const r=await fetch(KIT,{method:'POST',signal:AbortSignal.timeout(15000),headers:{Accept:'application/json'},body:new FormData(join)});
      if(!r.ok)throw r.status;const k=await r.json();
      if(k.status==='quarantined'&&/^https:\/\/[\w.-]+\.(kit|convertkit)\.com\//.test(k.url))return location.href=k.url; // Kit wants to see a person first
      if(k.status!=='success')throw k.status}
    catch{return say("That didn't work. Please try again.")}
    finally{go.disabled=false}}
  $('#signup').hidden=true;$('#check').hidden=false};
$('#stuck').hidden=true;button.disabled=go.disabled=false; // last: only now everything above works
}
