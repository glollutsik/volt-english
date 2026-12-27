const art = ['assets/words.webp','assets/book.webp','assets/chip.webp','assets/topics.webp'];
const $=q=>document.querySelector(q),main=$('main'),all=data.map((_,i)=>i),cats=['Слова','Определения','Аббревиатуры','Темы'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=(key,n=20,f=false)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="'+(f?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
const btn=(action,body,cls='',label='')=>'<button class="'+cls+'" onclick="'+action+'" '+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+body+'</button>';
const link=(to,body,cls='',label='')=>btn("go('"+to+"')",body,cls,label);
const track=(n,max)=>'<span class="track"><i style="width:'+100*n/(max||1)+'%"></i></span>';
const end=(count='')=>'<span class="end">'+count+icon('ChevronRight',18)+'</span>';
const image=i=>'<img alt="" draggable="false" class="thumb" src="'+art[i]+'">';
const go=route=>{if(location.hash.slice(1)===route)render();else location.hash=route};
const route=()=>location.hash.slice(1)||'home';
const shuffle=l=>{let b=[...l];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
let state={stars:[],wrong:[],known:[],read:[],dark:false};
try{Object.assign(state,JSON.parse(localStorage.getItem('volt-english-v1')||'{}'))}catch{}
const save=()=>{try{localStorage.setItem('volt-english-v1',JSON.stringify(state))}catch{toast('Прогресс доступен только до закрытия страницы')}};
function mark(key,i,on){state[key]=state[key].filter(x=>x!==i);if(on)state[key].push(i);save()}
let timer;
function toast(text){clearTimeout(timer);$('#toast').textContent=text;timer=setTimeout(()=>$('#toast').textContent='',3200)}
const logo='<svg width="40" height="42" viewBox="0 0 44 44" aria-hidden="true"><defs><linearGradient id="lg" x2=".7" y2="1"><stop stop-color="#50acff"/><stop offset="1" stop-color="#0959ee"/></linearGradient></defs><rect x="3" y="6" width="30" height="34" rx="8" fill="#93bfff" transform="rotate(-13 18 23)"/><rect x="10" y="4" width="30" height="36" rx="8" fill="url(#lg)" transform="rotate(8 25 22)"/><path d="M27.8 9.5 15 23.8h8.5l-2.7 11 13-15.5h-8.6z" fill="white" stroke="white" stroke-width="1.8" stroke-linejoin="round"/></svg>';
function header(){
 document.documentElement.classList.toggle('dark',state.dark);
 $('.wrap').innerHTML=link('home',logo+'Volt English','brand','На главную')+'<div class="flex">'+link('search',icon('Search',19)+'<span>Поиск</span><kbd>⌘ K</kbd>','search','Поиск')+btn('theme()',icon(state.dark?'Sun':'Moon',21),'circle',state.dark?'Светлая тема':'Тёмная тема')+'</div>';
}
function theme(){state.dark=!state.dark;save();header()}
function back(to='home',title='Главная'){return link(to,icon('ChevronLeft',18)+title,'back')}
function title(t,extra=''){return '<div class="heading"><h1>'+esc(t)+'</h1>'+extra+'</div>'}
function pool(c=-1,t=0){return all.filter(i=>(c<0||data[i][0]===c)&&(!t||data[i][3]===t))}
const known=ids=>ids.filter(i=>state.known.includes(i)).length;
const group=(i,t=0)=>'set/'+i+'/'+t;
function tile(i){
 const ids=pool(i),n=i===3?state.read.length:known(ids),total=i===3?15:ids.length;
 let name=cats[i],text=n+' из '+total+(i===3?' пройдено':' изучено');
 let dest=i===3?'topics':group(i);
 return link(dest,'<span class="art"><img alt="" draggable="false" src="'+art[i]+'"></span><span class="caption">'+name+'</span><span class="meta">'+text+'</span>'+track(n,total)+'<span class="go">'+icon('ArrowRight',22)+'</span>','tile c'+i)
}
function shortcuts(){return '<div class="shortcuts">'+['Избранное','Ошибки'].map((name,i)=>link(i?'wrong':'stars','<span class="badge">'+icon(i?'CircleAlert':'Star',23,!i)+'</span>'+name+end('<span class="count">'+(i?state.wrong:state.stars).length+'</span>'),'row '+(i?'error':'star'))).join('')+'</div>'}
function topicList(){
 return '<div class="list">'+topics.map(([ru,en],i)=>{
 let num=i+1,ids=pool(-1,num);
 return link('topic/'+num,'<span class="badge">'+(state.read.includes(num)?icon('Check'):String(num).padStart(2,'0'))+'</span><span class="grow">'+ru+'<small>'+en+'</small></span>'+end(known(ids)+' / '+ids.length),'row c'+(i%4))}).join('')+'</div>'
}
function home(){
 let mix=btn("startMix()",icon('Shuffle',18)+'<span>Вперемешку</span>','pill','10 случайных карточек');
 return title('Тренировки',mix)+'<div class="grid">'+cats.map((_,i)=>tile(i)).join('')+'</div>'+shortcuts();
}
function topic(t){
 let [ru,en,pg,txt,ruTxt]=topics[t-1],qs=questions[t-1].split(/(?<=\?)\s+/);
 return back('topics','Все темы')+title(ru)+
 '<div class="panel read"><div class="flex"><h2 class="grow">'+en+'</h2>'+btn('speak(topics['+(t-1)+'][3])',icon('Volume2'),'circle','Озвучить рассказ')+'</div><small>Professional English in Electronics · с. '+pg+'</small><p>'+txt+'</p><details><summary>Показать перевод</summary><p>'+ruTxt+'</p></details><details><summary>Экзаменационные вопросы</summary>'+qs.map((s,i)=>'<p class="flex"><span class="grow">'+esc(s)+'</span>'+btn('speak(questions['+(t-1)+'].split(/(?&lt;=\\?)\\s+/)['+i+'])',icon('Volume2',18),'circle','Озвучить вопрос')+'</p>').join('')+'</details></div>'+
 '<h2 class="space">Тренировка по теме</h2><div class="stack">'+[0,1,2].filter(c=>pool(c,t).length).map(c=>{let ids=pool(c,t);return link(group(c,t),image(c)+cats[c]+end(known(ids)+' / '+ids.length),'row')}).join('')+
 btn('startMix('+t+')',icon('Shuffle')+'Все карточки темы','primary')+btn("mark('read',"+t+",!state.read.includes("+t+"));render(false)",icon(state.read.includes(t)?'CircleCheck':'Check')+(state.read.includes(t)?'Тема пройдена · Отменить':'Отметить тему пройденной'),'pill')+'</div>'
}
let qtext='',config,session;
const voice=i=>btn('say('+i+')',icon('Volume2',20),'circle','Озвучить');
function star(i){let on=state.stars.includes(i);return btn('toggleStar('+i+',this)',icon('Star',20,on),'circle'+(on?' selected':''),on?'Убрать из избранного':'В избранное')}
function toggleStar(i,b){
 let on=!state.stars.includes(i);mark('stars',i,on);
 if(route()==='stars'){render(false);return}
 b.outerHTML=star(i)
}
function entry(i){
 const [c,x,y]=data[i];
 return '<div class="entry">'+btn('single('+i+')',esc(x)+(state.known.includes(i)?' <span style="color:var(--good)">✓</span>':'')+'<small>'+esc(y)+(data[i][4]?' · '+esc(data[i][4]):'')+'</small>','word')+voice(i)+star(i)+'</div>'
}
function entries(ids){return '<div class="list">'+ids.map(entry).join('')+'</div>'}
function searchPage(){
 return back()+title('Поиск')+'<input id="find" type="search" value="'+esc(qtext)+'" placeholder="Слово, перевод, сокращение или тема" aria-label="Поиск по материалам" oninput="qtext=this.value;results()"><section id="results"></section>'
}
function results(){
 let q=qtext.toLowerCase().trim(),ids=all.filter(i=>[...data[i].slice(1,3),data[i][4]||''].some(s=>s.toLowerCase().includes(q))).sort((a,b)=>+data[b][1].toLowerCase().startsWith(q)-data[a][1].toLowerCase().startsWith(q));
 let ts=topics.map(([a,b],i)=>q&&[a,b].some(s=>s.toLowerCase().includes(q))?link('topic/'+(i+1),icon('BookOpen')+a+end(),'row'):'').join('');
 $('#results').innerHTML='<div class="stack space">'+ts+'</div><h3 class="space">'+(q?'Найдено карточек':'Все карточки')+' · '+ids.length+'</h3>'+entries(ids)
}
function collection(key){
 let ids=state[key],fav=key==='stars';
 return back()+title(fav?'Избранное':'Ошибки')+(ids.length?'<div class="stack">'+btn("begin(state['"+key+"'],'cards')",icon('Play',17)+'Повторить все · '+ids.length,'primary')+entries(ids)+'</div>':'<div class="panel notice '+(fav?'star':'error')+'"><span class="badge">'+icon(fav?'Star':'CircleCheck',24)+'</span><h2>'+(fav?'Здесь пока пусто':'Ошибок пока нет')+'</h2><p>'+(fav?'Нажми на звезду рядом с карточкой, чтобы сохранить её здесь.':'Карточки с неверными ответами попадут сюда. Ответь правильно ещё раз, чтобы убрать их из списка.')+'</p>'+link(group(0),'Открыть слова','primary')+'</div>')
}
const modes={cards:'Карточки',test:'Тест',gap:'Пропуски',write:'Ввод ответа',listen:'На слух',build:'Собрать фразу',pairs:'Найти пары'};
function setPage(c,t){
 let cfg=config,ids=pool(c,cfg.t),ms=[['cards','test','write','listen','pairs'],['gap','cards','build'],['cards','test','write','gap']][c];
 let names=c===0?['EN → RU','RU → EN']:['Расшифровать','Назвать сокращение'];
 let blocks='<select aria-label="Тема" onchange="config.t=+this.value;render(false)"><option value="0">Все темы · '+pool(c).length+'</option>'+topics.map(([ru],i)=>pool(c,i+1).length?'<option value="'+(i+1)+'" '+(cfg.t===i+1?'selected':'')+'>'+ru+' · '+pool(c,i+1).length+'</option>':'').join('')+'</select>';
 return (t?back('topic/'+t,topics[t-1][0]):back())+title(cats[c])+
 '<div class="panel"><div class="stack">'+blocks+'<h3>Режим</h3></div><div class="pills">'+ms.map(m=>btn("config.mode='"+m+"';render(false)",modes[m],'option '+(cfg.mode===m?'active':''))).join('')+'</div>'+
 (c!==1&&['test','cards','write'].includes(cfg.mode)?'<h3>Направление</h3><div class="pills">'+names.map((s,i)=>btn("config.rev="+i+";render(false)",s,'option '+(cfg.rev===i?'active':''))).join('')+'</div>':'')+
 '<h3>Количество карточек</h3><div class="pills">'+[10,20,30,50,999].filter(n=>n<ids.length||n===999).map(n=>btn('config.n='+n+';render(false)',n===999?'Все · '+ids.length:n,'option '+((cfg.n===n||(n===999&&cfg.n>=ids.length))?'active':''))).join('')+'</div>'+
 btn('begin(shuffle(pool('+c+',config.t)).slice(0,config.n),config.mode,config.rev)',icon('Play',17)+'Начать тренировку','primary wide')+'</div>'+
 '<h2 class="space">Материалы <span class="muted">'+known(ids)+' / '+ids.length+'</span></h2>'+entries(ids)
}
let voiceRun=0;
function stop(){voiceRun++;if('speechSynthesis' in window)speechSynthesis.cancel()}
function speak(txt){
 if(!('speechSynthesis' in window))return toast('В этом браузере нет синтеза речи');
 stop();let id=voiceRun;
 const u=new SpeechSynthesisUtterance(txt.replaceAll('/',' or '));u.lang='en-US';u.rate=.88;
 let v=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en')).sort((a,b)=>+b.localService-+a.localService)[0];
 if(v){u.voice=v;u.lang=v.lang}
 u.onerror=()=>{if(id===voiceRun)toast('Озвучка недоступна. Проверь английский голос в браузере.')};
 speechSynthesis.speak(u)
}
function say(i){let [c,x,y]=data[i];speak(c===0?x.replace(/\s*\(.*?\)|\[.*?\]/g,'').trim():y)}
function startMix(t=0){begin(shuffle(pool(-1,t)).slice(0,t?999:10),'cards')}
function single(i){begin([i],'cards')}
function begin(ids,mode,rev=0){
 if(!ids.length)return;
 stop();session={from:route()==='run'?session.from:route(),ids:[...ids],mode,rev:['cards','test','write'].includes(mode)?rev:0,n:0,wrong:[],ok:0};
 prepare();go('run');
}
function prepare(){
 let s=session,i=s.ids[s.n],[c,x,y]=data[i];
 s.i=i;s.x=s.rev?y:x;s.y=s.rev?x:y;s.flip=false;s.result=null;s.picked=null;s.used=[];s.step=s.mode;
 if(s.mode==='gap'){
 let sentence=y.split(/(?<=[.!?])\s+/).find(a=>a.length>25)||y;
 let tokens=[...sentence.matchAll(/[A-Za-z]+(?:-[a-zA-Z]+)*/g)].filter(m=>m[0].length>3&&!/^(this|that|with|when|from|which|through|their|other|such|into|also|only|have|very|these|between|than|more|under|known|used|each|some|called|been|does|where|there|will|they|most|same|type)$/i.test(m[0]));
 let word=shuffle(tokens.filter(m=>m.index>0&&!x.toLowerCase().includes(m[0].toLowerCase())))[0]||tokens.at(-1)||sentence.match(/[a-zA-Z]+/);
 if(word){
 s.x=(c===2?x+' · ':'')+sentence.slice(0,word.index)+' ____ '+sentence.slice(word.index+word[0].length);
 s.y=word[0];let alt=shuffle([...new Set(pool(c).flatMap(j=>data[j][2].match(/[a-zA-Z]{5,}/g)||[]).map(t=>t.toLowerCase()))].filter(w=>!sentence.toLowerCase().includes(w))).slice(0,3);
 s.choices=shuffle([s.y,...alt.map(a=>s.y[0]===s.y[0].toUpperCase()?a[0].toUpperCase()+a.slice(1):a)])
 }else s.step='cards'
 }
 if(['test','listen'].includes(s.mode)){
 let alt=shuffle([...new Set(pool(c).filter(j=>!s.rev||data[j][2].toLowerCase()!==data[i][2].toLowerCase()).map(j=>data[j][s.rev?1:2]).filter(a=>a.toLowerCase()!==s.y.toLowerCase()))]).slice(0,3);s.choices=shuffle([s.y,...alt])
 }
 if(s.mode==='build'){
 s.y=y.split(/(?<=[.!?])\s+/).find(a=>a.length>=24)||y;
 let words=s.y.split(' '),len=Math.ceil(words.length/9);s.parts=[];while(words.length)s.parts.push(words.splice(0,len).join(' '));
 s.order=shuffle(s.parts.map((_,j)=>j));if(s.order.every((j,k)=>j===k))s.order.reverse()
 }
 if(s.mode==='pairs'){s.left=s.ids.slice(s.n,s.n+4);s.right=shuffle(s.left);s.done=[];s.tries=[];s.a=null;s.b=null}
 if(s.mode==='listen')say(i)
}
function assess(ok,j){
 let s=session;if(s.result!==null)return;
 s.result=ok;s.picked=j;
 mark('known',s.i,ok);mark('wrong',s.i,!ok);
 if(ok)s.ok++;else s.wrong.push(s.i);
 if(s.step==='cards')next();else draw()
}
function next(){
 stop();let s=session;s.n+=s.step==='pairs'?s.left.length:1;
 if(s.n<s.ids.length)prepare();
 draw();window.scrollTo(0,0)
}
function again(bad){let s=session;begin(shuffle(bad?s.wrong:s.ids),s.mode,s.rev)}
function pair(i,side){
 let s=session;
 if(s.done.includes(i)||s.n>=s.ids.length)return;
 s[side]=s[side]===i?null:i;
 if(s.a!=null&&s.b!=null){
 if(data[s.a][2]===data[s.b][2]){
 if(s.a!==s.b){let left=s.a,right=s.b;s.right=s.right.map(n=>n===left?right:n===right?left:n);i=left}
 s.done.push(i);let ok=!s.tries.includes(i);if(ok)s.ok++;else s.wrong.push(i);mark('known',i,ok);mark('wrong',i,!ok);
 }else{toast('Пара не совпала. Попробуй ещё раз');s.tries.push(s.a);mark('known',s.a,false);mark('wrong',s.a,true)}
 s.a=s.b=null;
 if(s.done.length===s.left.length){next();return}
 }draw()
}
const norm=v=>v.trim().toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/gi,' ').trim();
function written(){
 let s=session;let a=$('#input').value;if(!norm(a))return;
 let accept=[s.y,...s.y.split(/[,;\/\\]/)].flatMap(t=>[t,t.replace(/\(.*?\)|\[.*?\]/g,''),t.replace(/^to /i,'')]);
 assess(accept.some(t=>norm(t)===norm(a)),a)
}
function piece(k){let s=session;if(s.result!==null)return;s.used=s.used.includes(k)?s.used.filter(j=>j!==k):[...s.used,k];draw()}
function draw(){
 let s=session;if(!s)return;
 let finished=s.n>=s.ids.length,i=s.i,step=s.step,done=s.result!==null;
 let top='<div class="session">'+link(s.from,icon('X',19),'circle','Закрыть тренировку')+track(Math.min(s.ids.length,s.n+(done?1:0)+(step==='pairs'&&!finished?s.done.length:0)),s.ids.length)+'<span>'+Math.min(s.n+1,s.ids.length)+' / '+s.ids.length+'</span></div>';
 if(finished){main.innerHTML=top+'<div class="panel notice space stack"><h1>'+s.ok+' из '+s.ids.length+'</h1><h2>Тренировка завершена</h2><p>'+(s.wrong.length?'Осталось повторить карточек · '+s.wrong.length:'Все карточки пройдены без ошибок')+'</p>'+
 (s.wrong.length?btn('again(true)',icon('RotateCcw',17)+'Повторить ошибки','primary'):'')+btn('again(false)','Ещё раз',s.wrong.length?'pill':'primary')+link(s.from,'Готово','pill')+'</div>';return}
 if(step==='pairs'){
 main.innerHTML=top+'<h2 class="space">Найди пары</h2><div class="answers">'+['a','b'].map((side,k)=>'<div class="stack">'+(k?s.right:s.left).map(j=>btn("pair("+j+",'"+side+"')",esc(data[j][k+1]),'answer '+(s.done.includes(j)?'good':s[side]===j?'active':''))).join('')+'</div>').join('')+'</div>';return}
 let text=step==='cards'&&s.flip?s.y:s.x;
 let prompt='<b class="'+(text.length>38?'long':'')+'">'+esc(text)+'</b>',actions='';
 if(step==='cards'){
 if(s.flip&&data[i][4])prompt+='<span class="muted">'+esc(data[i][4])+'</span>';
 prompt=btn('session.flip=!session.flip;draw()',prompt+'<span class="guide">'+icon('RotateCw',15)+(s.flip?'Обратно':'Перевернуть карточку')+'</span>','prompt');
 actions='<div class="answers">'+btn('assess(false)',icon('RotateCcw',18)+'Повторить','answer bad')+btn('assess(true)',icon('Check')+'Знаю','answer good')+'</div>';
 }else{
 if(step==='listen')prompt=btn('say('+i+')',icon('Volume2',29)+'Прослушать ещё раз','primary')+(done?'<b>'+esc(text)+'</b>':'');
 prompt='<div class="prompt">'+prompt+'</div>';
 if(step==='write'){
 actions=done?'<div class="panel">Твой ответ · '+esc(s.picked)+'</div>':'<form class="stack" onsubmit="event.preventDefault();written()"><input autocomplete="off" spellcheck="false" autocapitalize="off" id="input" placeholder="Введи ответ" aria-label="Ответ" required>'+btn('','Проверить','primary')+'</form>'
 }else if(step==='build'){
 let assembled=s.used.map(j=>s.parts[j]).join(' ');
 actions='<div class="panel"><div class="pills">'+(s.used.map(k=>btn('piece('+k+')',esc(s.parts[k]),'option active')).join('')||'Выбирай фрагменты по порядку')+'</div><div class="pills">'+s.order.filter(k=>!s.used.includes(k)).map(k=>btn('piece('+k+')',esc(s.parts[k]),'option')).join('')+'</div></div>';
 if(!done&&s.used.length===s.parts.length)actions+='<div class="space">'+btn('assess('+String(assembled===s.y)+')','Проверить','primary wide')+'</div>'
 }else actions='<div class="answers">'+s.choices.map((a,j)=>btn('assess(session.choices['+j+']===session.y,'+j+')',esc(a),'answer '+(done?(a===s.y?'good':j===s.picked?'bad':''):'') )).join('')+'</div>';
 }
 let hint={cards:cats[data[i][0]],write:'Введи ответ',listen:'Выбери перевод',test:'Выбери ответ',gap:'Заполни пропуск',build:'Собери фразу'}[step];
 let fb=done?'<div class="feedback '+(s.result?'good':'bad')+'" role="status"><strong>'+(s.result?'Верно':'Правильный ответ')+'</strong><p>'+esc(step==='gap'?data[i][2]:s.y)+(data[i][4]?' · '+esc(data[i][4]):'')+'</p></div>'+btn('next()',s.n+1===s.ids.length?'Итоги':'Дальше'+icon('ArrowRight',18),'primary wide'):'';
 main.innerHTML=top+'<div class="panel question"><div class="flex"><span class="grow muted">'+hint+'</span>'+((['write','test','build','gap'].includes(step)&&!done)||step==='listen'?'':voice(i))+star(i)+'</div>'+prompt+'</div>'+actions+fb;
 if($('#input'))$('#input').focus({preventScroll:true});
 if(done&&main.getBoundingClientRect().bottom-105>innerHeight)main.lastElementChild.scrollIntoView({block:'nearest'})
}
let last='';
function render(scroll=true){
 let key=route(),[page,a,b]=key.split('/'),t=+a;
 if(page!=='run')stop();
 header();main.className=page==='home'?'':'inner';
 if(page==='set'&&[0,1,2].includes(t)&&(+b===0||topics[+b-1]&&pool(t,+b).length)){
 if(last!==key&&!(last==='run'&&config?.key===key))config={key,t:+b||0,mode:t===1?'gap':'cards',n:10,rev:0};
 main.innerHTML=setPage(t,+b||0)
 }else if(page==='run'&&session)draw();
 else if(page==='topics')main.innerHTML=back()+title('Темы')+topicList();
 else if(page==='topic'&&topics[t-1])main.innerHTML=topic(t);
 else if(page==='stars'||page==='wrong')main.innerHTML=collection(page);
 else if(page==='search'){main.innerHTML=searchPage();results();$('#find').focus();$('#find').select()}
 else if(page==='home')main.innerHTML=home();
 else{location.replace('#home');return}
 last=key;if(scroll)window.scrollTo(0,0)
}
window.onhashchange=()=>render();
window.onkeydown=e=>{
 if((e.metaKey||e.ctrlKey)&&e.code==='KeyK'){e.preventDefault();go('search');return}
 if(e.key==='Escape'){if(route()==='run')go(session.from);else go('home');return}
 if(e.target.closest('input,textarea,select,[contenteditable]')||e.metaKey||e.ctrlKey||e.altKey)return;
 if(route()==='run'&&session&&session.n<session.ids.length&&!e.repeat){
 if(e.code==='Space'&&session.step==='cards'&&!e.target.closest('button')){e.preventDefault();session.flip=!session.flip;draw()}
 if(e.key==='Enter'&&session.result!==null&&!e.target.closest('button'))next()
 }
};
render();
