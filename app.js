const $ = id => document.getElementById(id);
const KEY='lifeos-v1';
const defaults=[
 {id:'fit-am',name:'Morning fitness',category:'Fitness',time:'06:00',days:'daily',message:'Good morning. It is time for your morning fitness session.',enabled:true},
 {id:'study-math',name:'Mathematics practice',category:'Study',time:'19:00',days:'weekdays',message:'It is time for mathematics. Focus on one concept at a time.',enabled:true},
 {id:'study-review',name:'Review and homework',category:'Study',time:'20:00',days:'weekdays',message:'Time to review your mistakes and finish your homework.',enabled:true},
 {id:'fit-pm',name:'Evening fitness',category:'Fitness',time:'21:20',days:'daily',message:'It is time for your evening fitness session.',enabled:true},
 {id:'bed',name:'Wind down for bedtime',category:'Personal',time:'22:30',days:'daily',message:'Start winding down for an 11 PM bedtime.',enabled:true},
 {id:'fajr',name:'Fajr',category:'Prayer',time:'05:20',days:'daily',message:'It is time for Fajr prayer. Please check today’s local prayer time.',enabled:false},
 {id:'dhuhr',name:'Dhuhr',category:'Prayer',time:'12:20',days:'daily',message:'It is time for Dhuhr prayer. Please check today’s local prayer time.',enabled:false},
 {id:'asr',name:'Asr',category:'Prayer',time:'15:45',days:'daily',message:'It is time for Asr prayer. Please check today’s local prayer time.',enabled:false},
 {id:'maghrib',name:'Maghrib',category:'Prayer',time:'17:35',days:'daily',message:'It is time for Maghrib prayer. Please check today’s local prayer time.',enabled:false},
 {id:'isha',name:'Isha',category:'Prayer',time:'19:00',days:'daily',message:'It is time for Isha prayer. Please check today’s local prayer time.',enabled:false}
];
let state=load(), voiceOn=true, lastFired='';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{tasks:defaults,done:{},name:'Ayaan',voice:'en-US'}}catch{return {tasks:defaults,done:{},name:'Ayaan',voice:'en-US'}}}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function dateKey(){const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`}
function dayAllowed(t){const d=new Date().getDay();return t.days==='daily'||(t.days==='weekdays'&&d>=1&&d<=5)||(t.days==='weekend'&&(d===0||d===6))}
function todayTasks(){return state.tasks.filter(t=>t.enabled&&dayAllowed(t)).sort((a,b)=>a.time.localeCompare(b.time))}
function timeLabel(s){const [h,m]=s.split(':').map(Number);return new Date(2000,0,1,h,m).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}
function render(){
 const now=new Date();$('clock').textContent=now.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
 $('dateText').textContent=now.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'});
 $('todayLabel').textContent=now.toLocaleDateString([],{weekday:'long'}).toUpperCase()+' · YOUR DAY';
 $('greeting').textContent=`Good ${now.getHours()<12?'morning':now.getHours()<18?'afternoon':'evening'}, ${state.name||'there'}.`;
 const tasks=todayTasks(), done=state.done[dateKey()]||[];
 $('doneCount').textContent=done.length;$('routineCount').textContent=tasks.length;
 const pct=tasks.length?Math.round(done.filter(id=>tasks.some(t=>t.id===id)).length/tasks.length*100):0;
 $('progressPct').textContent=pct+'%';$('progressBar').style.width=pct+'%';
 const upcoming=tasks.find(t=>t.time>now.toTimeString().slice(0,5))||tasks[0];
 $('nextTitle').textContent=upcoming?upcoming.name:'No reminders scheduled';
 $('nextMeta').textContent=upcoming?`${timeLabel(upcoming.time)} · ${upcoming.category}`:'Add a reminder to your routine';
 $('taskList').innerHTML=tasks.map(t=>`<article class="task ${done.includes(t.id)?'done':''}"><button class="check" data-done="${t.id}" aria-label="Mark complete">${done.includes(t.id)?'✓':''}</button><div class="task-main"><div class="task-title">${esc(t.name)}</div><div class="task-meta">${esc(t.category)} · ${t.days==='daily'?'Every day':t.days==='weekdays'?'Weekdays':'Weekends'}</div></div><span class="tag">${esc(t.category)}</span><time class="task-time">${timeLabel(t.time)}</time><button class="edit-btn" data-edit="${t.id}" aria-label="Edit">⋯</button></article>`).join('')||'<div class="panel"><p>No reminders yet. Add your first activity.</p></div>';
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(s){const el=$('toast');el.textContent=s;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
function speak(text){if(!voiceOn||!('speechSynthesis'in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=state.voice||'en-US';speechSynthesis.speak(u)}
function notify(t){const msg=t.message||`It's time for ${t.name}.`;if('Notification'in window&&Notification.permission==='granted'){try{new Notification(t.name,{body:msg,icon:'icon.svg',tag:t.id})}catch{}}speak(msg);toast(msg)}
function checkReminders(){const now=new Date(),hm=now.toTimeString().slice(0,5),key=dateKey()+'-'+hm;if(key===lastFired)return;lastFired=key;todayTasks().filter(t=>t.time===hm).forEach(notify)}
function openEditor(t){$('taskId').value=t?.id||'';$('dialogTitle').textContent=t?'Edit reminder':'Add reminder';$('taskName').value=t?.name||'';$('taskCategory').value=t?.category||'Study';$('taskTime').value=t?.time||'18:00';$('taskDays').value=t?.days||'daily';$('taskMessage').value=t?.message||'';$('deleteTask').style.display=t?'inline-block':'none';$('taskDialog').showModal()}
$('taskList').addEventListener('click',e=>{const done=e.target.dataset.done,edit=e.target.dataset.edit;if(done){const arr=state.done[dateKey()]||[];state.done[dateKey()]=arr.includes(done)?arr.filter(x=>x!==done):[...arr,done];save();render()}if(edit){openEditor(state.tasks.find(t=>t.id===edit))}});
$('addTask').onclick=()=>openEditor();$('taskForm').addEventListener('submit',e=>{if(e.submitter?.id!=='saveTask')return;e.preventDefault();const id=$('taskId').value||crypto.randomUUID();const old=state.tasks.find(t=>t.id===id);const t={id,name:$('taskName').value.trim(),category:$('taskCategory').value,time:$('taskTime').value,days:$('taskDays').value,message:$('taskMessage').value.trim()||`It's time for ${$('taskName').value.trim()}.`,enabled:old?.enabled??true};state.tasks=old?state.tasks.map(x=>x.id===id?t:x):[...state.tasks,t];save();$('taskDialog').close();render();toast('Reminder saved')});
$('deleteTask').onclick=()=>{const id=$('taskId').value;state.tasks=state.tasks.filter(t=>t.id!==id);save();$('taskDialog').close();render();toast('Reminder deleted')};
$('enableNotifications').onclick=async()=>{if(!('Notification'in window)){toast('Notifications are not supported in this browser');return}const p=await Notification.requestPermission();$('permissionStatus').textContent='Notification permission: '+p;toast(p==='granted'?'Notifications enabled':'Notifications not enabled')};
$('voiceToggle').onclick=()=>{voiceOn=!voiceOn;$('voiceToggle').textContent='Voice: '+(voiceOn?'On':'Off');if(!voiceOn&&'speechSynthesis'in window)speechSynthesis.cancel()};
$('testVoice').onclick=()=>speak(`Hello ${state.name}. This is your LifeOS voice reminder test.`);$('savePrefs').onclick=()=>{state.name=$('displayName').value.trim()||'there';state.voice=$('voiceStyle').value;save();render();toast('Preferences saved')};
$('settingsJump').onclick=()=>$('settings').scrollIntoView({behavior:'smooth'});$('displayName').value=state.name||'Ayaan';$('voiceStyle').value=state.voice||'en-US';
if('Notification'in window)$('permissionStatus').textContent='Notification permission: '+Notification.permission;
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();setInterval(()=>{render();checkReminders()},15000);
