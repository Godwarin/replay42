import React, { useEffect, useRef, useState } from 'react';
import { FortyTwo } from './components/FortyTwo/FortyTwo.jsx';
import { exportAnonymous, exportSummary } from './storyExport.js';
import Stories from './Stories.jsx';
import TakeoutGuide, { archiveHelpLabel } from './TakeoutGuide.jsx';
import { bg, bgNotice, bgStory } from './bg.js';
import { Calendar, dateLabel, recapCopy } from './recap.jsx';

const copy = {ru:{tagline:"Твой YouTube. Твои правила.",intro:"Твоя история заслуживает повтора.",lead:"Собери персональные итоги YouTube из Google Takeout. Без аккаунта, без сервера — прямо на твоём устройстве.",start:"Начать",demo:"Посмотреть демо",how:"Как это работает",privacy:"Приватность",upload:"Выбрать файлы",choose:"Загрузи свою историю",drop:"Перетащи сюда файлы или выбери на устройстве",formats:"ZIP, JSON или HTML · можно выбрать несколько файлов и частей экспорта",safe:"Файлы обрабатываются локально и не загружаются на сервер.",guide:"Как получить историю",step1:"Открой Google Takeout по ссылке и оставь YouTube и YouTube Music.",step2:"Нажми «Все данные YouTube», оставь только «История». В разделе «Несколько форматов» можно выбрать JSON или HTML.",step3:"Выбери доставку по ссылке, один экспорт, ZIP и размер 2 ГБ. Создай экспорт и дождись письма Google.",step4:"Скачай все части архива и выбери их здесь. Подготовка может занять от нескольких минут до нескольких дней.",open:"Открыть Google Takeout",processing:"Читаем твою историю",cancel:"Отменить",years:"Выбери год",stories:"Смотреть итоги",details:"Подробная аналитика",again:"Загрузить другие файлы",prev:"Назад",next:"Дальше",total:"записей просмотров",unique:"уникальных видео",channels:"каналов",favChannel:"Твой главный канал",favVideo:"Видео года",busy:"Самый активный день",streak:"дней подряд",night:"Активность по часам",months:"Твой год по месяцам",searches:"Твои поиски",repeats:"Пересмотрено",end:"Вот таким был твой YouTube.",recap:"Итоги года",save:"Скачать карточку PNG",portrait:"Вертикальная карточка",summary:"Сводная карточка",share:"Поделиться",demoLabel:"ДЕМО · ВЫМЫШЛЕННЫЕ ДАННЫЕ",records:"записей",noData:"Недостаточно данных",count:"просмотров",info:"Время просмотра и количество досмотренных видео в истории недоступны. Удалённые записи и отключённая история влияют на результат.",about:"RePlay — независимый проект, не связанный с Google или YouTube. История обрабатывается в памяти устройства и удаляется при закрытии страницы. Мы не используем аналитику, трекеры и внешние шрифты.",close:"Закрыть",warn:"Результаты зависят от полноты истории. Даты сгруппированы по часовому поясу устройства.",invalid:"Не удалось обработать файлы. Убедись, что это история YouTube из Google Takeout, и попробуй снова.",exportNote:"В карточке будут показаны выбранный год, число просмотров, топ-канал и название RePlay.",loading:"Обработка",first:"Первое видео",last:"Последнее видео",active:"активных дней",average:"в среднем за активный день",byday:"Активность по дням недели",top:"Топ каналов",more:"Подробнее",noSearch:"История поиска недоступна или пуста.",language:"Язык",yearsLabel:"год",searchCount:"поисковых запросов",done:"Готово",restart:"Пересмотреть",tutorial:"Инструкция",limits:"HTML до 128 МиБ, JSON до 128 МиБ. Суммарно до 192 МиБ после распаковки.",firstTime:"Каналы, впервые появившиеся в доступной истории",previous:"Предыдущий год",listen:"Твои персональные итоги",note:"Всё происходит здесь",noFile:"Не найдено поддерживаемых записей истории.",progress:"Подготовка",skip:"Пропустить",aboutLabel:"О проекте"},en:{tagline:"Your YouTube. Your rules.",intro:"Your history deserves a replay.",lead:"Turn your Google Takeout history into a personal YouTube recap. No account, no server — right on your device.",start:"Get started",demo:"Explore demo",how:"How it works",privacy:"Privacy",upload:"Choose files",choose:"Bring your history",drop:"Drop files here or choose them from your device",formats:"ZIP, JSON or HTML · multiple files and export parts supported",safe:"Files stay on your device and are processed locally.",guide:"Get your history",step1:"Open Google Takeout and keep YouTube and YouTube Music selected.",step2:"Choose “All YouTube data included”, keep only History. Under “Multiple formats”, choose JSON or HTML.",step3:"Choose delivery via link, one export, ZIP and 2 GB. Create the export and wait for Google’s email.",step4:"Download every part and select them here. Preparation may take minutes or days.",open:"Open Google Takeout",processing:"Reading your history",cancel:"Cancel",years:"Choose a year",stories:"See your recap",details:"Detailed analytics",again:"Choose other files",prev:"Back",next:"Next",total:"watch history entries",unique:"unique videos",channels:"channels",favChannel:"Your top channel",favVideo:"Video of the year",busy:"Your busiest day",streak:"days in a row",night:"Activity by hour",months:"Your year by month",searches:"Your searches",repeats:"Watched again",end:"That was your YouTube.",recap:"Your year in review",save:"Download PNG card",portrait:"Vertical story card",summary:"Summary card",share:"Share",demoLabel:"DEMO · FICTIONAL DATA",records:"entries",noData:"Not enough data",count:"views",info:"Watch duration and completed views are not available in the history. Deleted entries and paused history affect results.",about:"RePlay is independent and is not affiliated with Google or YouTube. History is processed in device memory and removed when you close the page. We use no analytics, trackers or external fonts.",close:"Close",warn:"Results depend on the completeness of your history. Dates use your device time zone.",invalid:"Could not process the files. Check that they contain YouTube history from Google Takeout and try again.",exportNote:"The card includes your selected year, view count, top channel and RePlay branding.",loading:"Processing",first:"First video",last:"Last video",active:"active days",average:"per active day on average",byday:"Activity by weekday",top:"Top channels",more:"Details",noSearch:"Search history is missing or empty.",language:"Language",yearsLabel:"year",searchCount:"searches",done:"Done",restart:"Replay",tutorial:"Guide",limits:"HTML up to 128 MiB, JSON up to 128 MiB. Up to 192 MiB total after extraction.",firstTime:"Channels first seen in available history",previous:"Previous year",listen:"Your personal recap",note:"Everything happens here",noFile:"No supported history entries found.",progress:"Preparing",skip:"Skip",aboutLabel:"About"},uk:{tagline:"Твій YouTube. Твої правила.",intro:"Твоя історія заслуговує на повтор.",lead:"Створи персональні підсумки YouTube з Google Takeout. Без акаунта й сервера — прямо на твоєму пристрої.",start:"Почати",demo:"Переглянути демо",how:"Як це працює",privacy:"Приватність",upload:"Вибрати файли",choose:"Завантаж свою історію",drop:"Перетягни файли сюди або вибери на пристрої",formats:"ZIP, JSON або HTML · можна вибрати кілька файлів і частин експорту",safe:"Файли обробляються локально і не завантажуються на сервер.",guide:"Як отримати історію",step1:"Відкрий Google Takeout і залиш YouTube та YouTube Music.",step2:"Натисни «Усі дані YouTube», залиш лише «Історія». У розділі форматів можна вибрати JSON або HTML.",step3:"Вибери доставку за посиланням, один експорт, ZIP і розмір 2 ГБ. Створи експорт і дочекайся листа Google.",step4:"Завантаж усі частини архіву та вибери їх тут. Підготовка може тривати від хвилин до кількох днів.",open:"Відкрити Google Takeout",processing:"Читаємо твою історію",cancel:"Скасувати",years:"Вибери рік",stories:"Дивитися підсумки",details:"Детальна аналітика",again:"Завантажити інші файли",prev:"Назад",next:"Далі",total:"записів переглядів",unique:"унікальних відео",channels:"каналів",favChannel:"Твій головний канал",favVideo:"Відео року",busy:"Найактивніший день",streak:"днів поспіль",night:"Активність за годинами",months:"Твій рік за місяцями",searches:"Твої пошуки",repeats:"Переглянуто знову",end:"Ось таким був твій YouTube.",recap:"Підсумки року",save:"Завантажити картку PNG",portrait:"Вертикальна картка",summary:"Зведена картка",share:"Поділитися",demoLabel:"ДЕМО · ВИГАДАНІ ДАНІ",records:"записів",noData:"Недостатньо даних",count:"переглядів",info:"Час перегляду й кількість додивлених відео в історії недоступні. Видалені записи та вимкнена історія впливають на результат.",about:"RePlay — незалежний проєкт, не пов’язаний з Google або YouTube. Історія обробляється в пам’яті пристрою і видаляється після закриття сторінки. Ми не використовуємо аналітику, трекери чи зовнішні шрифти.",close:"Закрити",warn:"Результати залежать від повноти історії. Дати згруповано за часовим поясом пристрою.",invalid:"Не вдалося обробити файли. Перевір, чи містять вони історію YouTube з Google Takeout, і спробуй ще раз.",exportNote:"Картка міститиме вибраний рік, кількість переглядів, головний канал і назву RePlay.",loading:"Обробка",first:"Перше відео",last:"Останнє відео",active:"активних днів",average:"у середньому за активний день",byday:"Активність за днями тижня",top:"Топ каналів",more:"Докладніше",noSearch:"Історія пошуку відсутня або порожня.",language:"Мова",yearsLabel:"рік",searchCount:"пошукових запитів",done:"Готово",restart:"Переглянути знову",tutorial:"Інструкція",limits:"HTML до 128 МіБ, JSON до 128 МіБ. Загалом до 192 МіБ після розпакування.",firstTime:"Канали, що вперше з’явилися в доступній історії",previous:"Попередній рік",listen:"Твої персональні підсумки",note:"Усе відбувається тут",noFile:"Підтримуваних записів історії не знайдено.",progress:"Підготовка",skip:"Пропустити",aboutLabel:"Про проєкт"}};

function demoData() { const watches = []; for (let i=0;i<320;i++) { const d=new Date(2025,i%12,1+(i*7)%27,(i*5)%24); const v=i%23; const c=v%6; watches.push({ timestamp:d.toISOString(), videoId:`demo${v}`, title:['A new adventure','The sound of the city','One more episode','Building something new','A different perspective'][v%5]+(v>=5? ` #${Math.floor(v/5)+1}` : ''), channelId:`demo-channel-${c}`, channel:['Studio North','After Hours','The Daily Cut','Pixel Stories','Open World','Side Quest'][c] }); } return { watches, searches:[{timestamp:'2025-03-04T12:00:00Z',query:'new music'},{timestamp:'2025-05-04T12:00:00Z',query:'new music'}], warnings:[] }; }
const notice = {ru:{UNRECOGNIZED_EVENTS:"Некоторые записи не распознаны и пропущены.",SOME_FILES_INVALID:"Некоторые файлы не удалось прочитать.",UNSUPPORTED_FILE:"Некоторые файлы не поддерживаются.",INPUT_TOO_LARGE:"Общий размер выбранных файлов превышает 512 МБ.",ENTRY_TOO_LARGE:"Превышен лимит файла или записи HTML.",EXPANDED_TOO_LARGE:"Суммарный размер распакованных файлов превышает 192 МБ."},en:{UNRECOGNIZED_EVENTS:"Some entries could not be recognized and were skipped.",SOME_FILES_INVALID:"Some files could not be read.",UNSUPPORTED_FILE:"Some files are unsupported.",INPUT_TOO_LARGE:"Selected files exceed 512 MB in total.",ENTRY_TOO_LARGE:"File or HTML record size limit exceeded.",EXPANDED_TOO_LARGE:"Extracted files exceed 192 MB in total."},uk:{UNRECOGNIZED_EVENTS:"Деякі записи не розпізнано та пропущено.",SOME_FILES_INVALID:"Деякі файли не вдалося прочитати.",UNSUPPORTED_FILE:"Деякі файли не підтримуються.",INPUT_TOO_LARGE:"Загальний розмір файлів перевищує 512 МБ.",ENTRY_TOO_LARGE:"Перевищено ліміт файлу або запису HTML.",EXPANDED_TOO_LARGE:"Загальний розмір розпакованих файлів перевищує 192 МБ."}};
const storyCopy = {ru:{save:"Скачать этот экран",exportNote:"В PNG попадёт только этот экран и обозначение RePlay.",copyDone:"Ссылка на сервис скопирована.",copyError:"Не удалось поделиться ссылкой или скопировать её.",exportError:"Не удалось сохранить PNG. Попробуйте ещё раз."},en:{save:"Download this slide",exportNote:"The PNG will contain only this slide and the RePlay mark.",copyDone:"Link to the service copied.",copyError:"Could not share or copy the link.",exportError:"Could not save the PNG. Please try again."},uk:{save:"Завантажити цей екран",exportNote:"PNG міститиме лише цей екран і позначку RePlay.",copyDone:"Посилання на сервіс скопійовано.",copyError:"Не вдалося поділитися посиланням або скопіювати його.",exportError:"Не вдалося зберегти PNG. Спробуйте ще раз."}};
const skippedCopy = {
  ru: { total:'Пропущено записей', invalidTime:'дата отсутствует или не распознана', unsupportedActivity:'действие не поддерживается' },
  uk: { total:'Пропущено записів', invalidTime:'дата відсутня або не розпізнана', unsupportedActivity:'дія не підтримується' },
  en: { total:'Entries skipped', invalidTime:'missing or unrecognized date', unsupportedActivity:'unsupported activity' },
  bg: { total:'Пропуснати записи', invalidTime:'липсваща или неразпозната дата', unsupportedActivity:'неподдържано действие' },
};

const workerFailureCopy = {
  ru: { message:'Обработчик истории не запустился. Обнови страницу и выбери архив снова.', reload:'Обновить страницу' },
  uk: { message:'Обробник історії не запустився. Онови сторінку та вибери архів ще раз.', reload:'Оновити сторінку' },
  en: { message:'The history importer could not start. Reload the page and select your archive again.', reload:'Reload page' },
  bg: { message:'Импортирането не можа да стартира. Презареди страницата и избери архива отново.', reload:'Презареди страницата' },
};

function Bars({values, labels, every=1}) {
 const max=Math.max(1,...values);
 return <div className="bars" role="img" aria-label={values.map((value,i)=>`${labels[i]}: ${value}`).join(', ')}>
   {values.map((value,i)=><div className="barwrap" key={i}>
     <div className="bar" style={{height:`${value/max*100}%`}} title={`${labels[i]}: ${value}`} />
     <small>{i%every===0 ? labels[i] : '\u00A0'}</small>
   </div>)}
 </div>;
}
function Ranking({items, empty}) { return items?.length ? <ol className="ranking">{items.slice(0,10).map((x,i)=><li key={x.key}><span className="rank">{String(i+1).padStart(2,'0')}</span><span>{x.label}{x.approximate && ' ?'}</span><b>{x.count}</b></li>)}</ol> : <p className="muted">{empty}</p>; }

export default function App() {
 const [lang,setLang]=useState(()=>navigator.languages.map(value=>value.slice(0,2)).find(value=>['en','ru','uk','bg'].includes(value)) || 'en');
 const t=lang==='bg' ? bg : copy[lang], s=lang==='bg' ? bgStory : storyCopy[lang], extra=recapCopy[lang];
 const [page,setPage]=useState('home'), [years,setYears]=useState([]), [warnings,setWarnings]=useState([]), [year,setYear]=useState(null), [result,setResultData]=useState(null), [index,setIndex]=useState(0), [error,setError]=useState(''), [actionMessage,setActionMessage]=useState(''), [progress,setProgress]=useState(null), [demo,setDemo]=useState(false), [drag,setDrag]=useState(false), [playing,setPlaying]=useState(false);
 const [skippedEntries,setSkippedEntries]=useState(null);
 const worker=useRef(null), fileInput=useRef(null), touch=useRef(0), main=useRef(null), requestedYear=useRef(null);
 useEffect(()=>{document.documentElement.lang=lang; document.title=`RePlay  ·  ${t.tagline}`;},[lang,t.tagline]);
 useEffect(()=>{
   if (page==='home') return;
   const heading=main.current?.querySelector('h1');
   if (heading) {
     heading.tabIndex=-1;
     heading.focus({preventScroll:true});
   }
   window.scrollTo(0,0);
 },[page]);
 useEffect(()=>{setActionMessage('')},[index,page]);
 useEffect(()=>()=>worker.current?.terminate(),[]);
 const clearHistory=()=>{
   worker.current?.terminate();
   worker.current=null;
   setYears([]);
   setWarnings([]);
   setSkippedEntries(null);
   setResultData(null);
   requestedYear.current=null;
   setYear(null);
   setDemo(false);
   setError('');
   setPlaying(false);
 };
 const reset=()=>{clearHistory();setPage('home');window.scrollTo(0,0);};
 const openUpload=()=>{clearHistory();setPage('upload');};
 const startImport=(request,isDemo=false)=>{
   clearHistory();
   setPage('processing');
   setProgress(null);
   const job=new Worker(new URL('./data/import.worker.ts',import.meta.url),{type:'module'});
   worker.current=job;
   const fail=(code)=>{
     if (worker.current!==job) return;
     clearHistory();
     setError(code);
     setPage('upload');
   };
   job.onmessage=({data:message})=>{
     if (worker.current!==job) return;
     if (message.type==='progress') setProgress(message);
     if (message.type==='error') fail(message.code);
     if (message.type==='ready') {
       setYears(message.years);
       setWarnings(message.warnings);
       setSkippedEntries(message.skippedEntries);
       setDemo(isDemo);
       requestedYear.current=message.result.year;
       setYear(message.result.year);
       setResultData(message.result);
       setPage('year');
     }
     if (message.type==='year' && message.result.year===requestedYear.current) setResultData(message.result);
   };
   job.onerror=()=>fail('IMPORT_WORKER_UNAVAILABLE');
   job.postMessage(request);
 };
 const load=(files)=>{if(files?.length)startImport({files:Array.from(files)});};
 const startDemo=()=>startImport({demo:demoData()},true);
 const chooseYear=(selected)=>{
   if (year===selected) return;
   requestedYear.current=selected;
   setYear(selected);
   setResultData(null);
   worker.current?.postMessage({year:selected});
 };
 const goTo=(destination)=>{
   if (page==='processing') clearHistory();
   setPlaying(false);
   setPage(destination);
 };
 const shareLink=async()=>{
   setActionMessage('');
   try {
     const url=new URL(import.meta.env.BASE_URL,window.location.href);
     url.search='';
     url.hash='';
     if(navigator.share) await navigator.share({title:'RePlay',url:url.href});
     else if(navigator.clipboard){
       await navigator.clipboard.writeText(url.href);
       setActionMessage(s.copyDone);
     } else setActionMessage(s.copyError);
   } catch(error) {
     if(error?.name!=='AbortError') setActionMessage(s.copyError);
   }
 };
 const download=async(portrait)=>{
   setActionMessage('');
   try { await exportSummary({result,labels:t,lang,demo,portrait}); }
   catch { setActionMessage(s.exportError); }
 };
 const number=(value)=>value.toLocaleString(lang);
 const monthNames=Array.from({length:12},(_,i)=>new Intl.DateTimeFormat(lang,{month:'short'}).format(new Date(2025,i,1)));
 const hourLabels=Array.from({length:24},(_,i)=>String(i).padStart(2,'0')+':00');
 const knownCount=(count,identified)=>!identified?t.noData:(identified<result.totalWatches?'≥':'')+number(count);
 const topChannel=result?.topChannels[0];
 const busiest=result?.busiestDay;
 const streak=result?.longestStreak;
 const maxMonth=result?.totalWatches ? result.months.indexOf(Math.max(...result.months)) : -1;
 const openStories=()=>setPage('stories');

 const yearPicker = <div className="year-grid" role="group" aria-label={t.years}>
   {years.map(y=><button key={y} aria-pressed={year===y} className={year===y?'selected':''} onClick={()=>chooseYear(y)}>{y}</button>)}
 </div>;
 const skippedSummary = skippedEntries && `${skippedCopy[lang].total} — ${number(skippedEntries.invalidTime + skippedEntries.unsupportedActivity)} (${
   Object.entries(skippedEntries).filter(([,count])=>count>0).map(([reason,count])=>`${skippedCopy[lang][reason]} — ${number(count)}`).join(', ')
 }).`;
 return <>
   <button className="skip-link" onClick={()=>{main.current?.focus();main.current?.scrollIntoView();}}>{extra.skipToMain}</button>
   {page!=='stories'&&<header className="header">
     <button className="brand" onClick={reset} aria-label="RePlay">RE<span>▶</span>LAY</button>
     <nav>
       <button onClick={()=>goTo('guide')}>{t.how}</button>
       <button onClick={()=>goTo('privacy')}>{t.privacy}</button>
       <label className="sr-only" htmlFor="language">{t.language}</label>
       <select id="language" value={lang} onChange={event=>setLang(event.target.value)}>
         <option value="en">EN</option><option value="ru">RU</option><option value="uk">UA</option><option value="bg">BG</option>
       </select>
     </nav>
   </header>}
   {demo&&page!=='stories'&&<div className="demo-label">{t.demoLabel}</div>}
   <main id="content" ref={main} tabIndex={-1}>
     {page==='home'&&<section className="hero shell">
       <div className="hero-copy">
         <div className="hero-kicker">REPLAY <span> / </span> YOUR YEAR IN VIDEO</div>
         <h1>{t.intro}</h1>
         <p className="lede">{t.lead}</p>
         <div className="actions"><button className="primary" onClick={openUpload}>{t.start}</button><button className="secondary" onClick={startDemo}>{t.demo}</button></div>
         <p className="micro">{t.safe}</p>
       </div>
       <div className="hero-art">
         <div className="hero-grid" aria-hidden="true"/>
         <FortyTwo className="forty" style={{height:'100%',width:'100%'}} fontSize={12}/>
         <span className="hero-side-label" aria-hidden="true">A PERSONAL ARCHIVE<br/>IN MOTION</span>
         <span className="art-foot" aria-hidden="true">REPLAY / 42</span>
       </div>
     </section>}
     {page==='guide'&&<TakeoutGuide lang={lang} onImport={openUpload}/>}
     {page==='privacy'&&<section className="page shell narrow">
       <h1>{t.privacy}<span className="red">.</span></h1>
       <p className="bigtext">{t.about}</p><p>{t.info}</p>
       <button className="secondary" onClick={()=>setPage(years.length?'year':'home')}>{t.close}</button>
     </section>}
     {page==='upload'&&<section className="page shell narrow">
       <h1>{t.choose}<span className="red">.</span></h1>
       <div className={'drop '+(drag?'drag':'')} onDragOver={event=>{event.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={event=>{event.preventDefault();setDrag(false);load(event.dataTransfer.files)}}>
         <span className="upload-icon" aria-hidden="true">↥</span><h2>{t.drop}</h2><p>{t.formats}</p>
         <input ref={fileInput} aria-label={t.upload} tabIndex={-1} type="file" accept=".zip,.json,.html,.htm" multiple onChange={event=>{load(event.target.files);event.target.value=''}} className="sr-only"/>
         <div className="actions import-actions">
           <button className="primary" onClick={()=>fileInput.current?.click()}>{t.upload}</button>
           <button className="link" onClick={()=>goTo('guide')}>{archiveHelpLabel(lang)}</button>
         </div>
       </div>
       {error==='IMPORT_WORKER_UNAVAILABLE' ? <div>
         <p className="error" role="alert">{workerFailureCopy[lang].message}</p>
         <button className="secondary" onClick={()=>window.location.reload()}>{workerFailureCopy[lang].reload}</button>
       </div> : error&&<p className="error" role="alert">{error==='NO_HISTORY'?t.noFile:(lang==='bg'?bgNotice:notice[lang])[error]||t.invalid}</p>}
       <p className="micro">{t.safe}</p><p className="micro">{t.limits} {lang!=='bg'&&extra.inputLimit}</p>
     </section>}
     {page==='processing'&&<section className="page shell processing">
       <FortyTwo style={{height:210,width:'100%',maxWidth:550}}/>
       <h1>{t.processing}<span className="red">.</span></h1>
       <progress aria-label={t.loading} max="100" value={progress?.percent}/>
       <p>{progress ? number(progress.percent)+'%':t.progress}</p>
       <button className="secondary" onClick={openUpload}>{t.cancel}</button>
     </section>}
     {page==='year'&&<section className="page shell narrow">
       <h1>{t.years}<span className="red">.</span></h1>
       <p className="lede">{t.warn}</p>
       {warnings.length>0&&<div className="warning">{warnings.map(code=><p key={code}>{code==='UNRECOGNIZED_EVENTS'&&skippedSummary?skippedSummary:code==='AMBIGUOUS_AD_OVERLAP'?({
         ru:'Часть событий имеет одинаковое время и видео в рекламной и обычной истории. Возможно, среди просмотров есть копии рекламы.',
         uk:'Деякі події мають однаковий час і відео в рекламній та звичайній історії. Серед переглядів можуть бути копії реклами.',
         en:'Some ad and watch entries share the same time and video. The watch count may include copies of ad events.',
         bg:'Някои рекламни и обикновени записи имат еднакъв час и видео. В гледанията може да има копия на реклами.'
       })[lang]:(lang==='bg'?bgNotice:notice[lang])[code]||t.warn}</p>)}</div>}
       {yearPicker}
       <div className="actions">
         <button disabled={!result} className="primary" onClick={openStories}>{t.stories}</button>
         <button disabled={!result} className="secondary" onClick={()=>goTo('details')}>{t.details}</button>
       </div>
       {!result&&<p role="status">{t.loading}</p>}
       <button className="link spaced" onClick={openUpload}>{t.again}</button>
     </section>}
     {page==='stories'&&result&&<Stories result={result} year={year} lang={lang} t={t} extra={extra} s={s} demo={demo} onClose={()=>goTo('year')} onDetails={()=>goTo('details')}/>}
     {page==='details'&&<section className="page shell">
       <div className="details-head"><div><span className="eyebrow">REPLAY / {year}</span><h1>{t.details}<span className="red">.</span></h1></div><button className="secondary" disabled={!result} onClick={openStories}>{t.stories}</button></div>
       {yearPicker}
       {!result ? <p role="status">{t.loading}</p> : <>
       <div className="metrics">
         <div><b>{number(result.totalWatches)}</b><span>{t.total}</span></div>
         <div><b>{knownCount(result.uniqueVideos,result.identifiableVideoWatches)}</b><span>{t.unique}</span></div>
         <div><b>{result.channelCountsApproximate?'≈':''}{knownCount(result.uniqueChannels,result.identifiableChannelWatches)}</b><span>{t.channels}</span></div>
         <div><b>{number(result.activeDays)}</b><span>{t.active}</span></div>
       </div>
       <p className="micro">{t.warn} {t.info}</p>
       <div className="details-grid">
         <article><h2>{t.top}</h2><Ranking items={result.topChannels} empty={t.noData}/></article>
         <article className="video-of-year"><h2>{t.favVideo}</h2>
           {result.videoOfYear ? <>
             <h3>{result.videoOfYear.label}</h3>
             {result.videoOfYear.channel&&<p>{result.videoOfYear.channel}</p>}
             <p><b>{number(result.videoOfYear.count)}</b> {t.total}</p>
             {result.topVideos.length>1&&<details><summary>{t.more}</summary>
               <Ranking items={result.topVideos} empty={t.noData}/>
             </details>}
           </> : <p>{t.noData}</p>}
         </article>
         <article><h2>{t.months}</h2>
           {maxMonth>=0&&<p>{extra.bestMonth}  ·  <strong>{monthNames[maxMonth]}</strong> ({number(result.months[maxMonth])})</p>}
           <Bars values={result.months} labels={monthNames}/>
         </article>
         <article><h2>{t.night}</h2><Bars values={result.hours} labels={hourLabels} every={4}/></article>
         <article><h2>{t.byday}</h2><Bars values={result.weekdays} labels={Array.from({length:7},(_,i)=>new Intl.DateTimeFormat(lang,{weekday:'short'}).format(new Date(2025,0,5+i)))}/></article>
         <article><h2>{t.searches}</h2><Ranking items={result.topSearches} empty={t.noSearch}/>{result.totalSearches>0&&<Bars values={result.monthlySearches} labels={monthNames}/>}</article>
         <article className="wide"><h2>{extra.calendar}</h2><Calendar summary={result} lang={lang} labels={extra} noData={t.noData}/></article>
         <article><h2>{t.firstTime}</h2><Ranking items={result.newChannels} empty={t.noData}/></article>
         <article><h2>{extra.interests}</h2>{result.halfYearLeaders.map((channel,i)=><p key={i}>{i?extra.secondHalf:extra.firstHalf}  ·  <b>{channel?.label||t.noData}</b>{channel&&' ('+number(channel.count)+')'}</p>)}</article>
         <article><h2>{extra.concentration}</h2>
           {result.identifiableChannelWatches ? <dl className="shares">
             {result.topChannels.slice(0,5).map(channel=><div key={channel.key}><dt>{channel.label}{channel.approximate?' ?':''}</dt><dd>{(channel.count/result.totalWatches).toLocaleString(lang,{style:'percent',maximumFractionDigits:1})}</dd></div>)}
             <div><dt>{extra.others}</dt><dd>{(1-result.topChannels.slice(0,5).reduce((sum,channel)=>sum+channel.count,0)/result.totalWatches).toLocaleString(lang,{style:'percent',maximumFractionDigits:1})}</dd></div>
           </dl> : <p>{t.noData}</p>}
         </article>
         <article><h2>{extra.comparison}</h2>
           {result.yearTotals.length>1 ? <><p className="micro">{extra.partial}</p><dl className="shares">{result.yearTotals.map(total=><div key={total.year}><dt>{total.year}</dt><dd>{number(total.watches)}  ·  {number(total.searches)} {t.searchCount}</dd></div>)}</dl></> : <p>{t.noData}</p>}
         </article>
         <article><h2>{t.more}</h2>
           <p>{t.busy}  ·  <b>{busiest?dateLabel(busiest.date,lang)+' ('+number(busiest.count)+')':t.noData}</b></p>
           <p>{extra.achievement}  ·  <b>{streak?number(streak.days)+' '+t.streak:t.noData}</b></p>
           <p>{t.average}  ·  <b>{result.averagePerActiveDay?.toLocaleString(lang,{maximumFractionDigits:1})??t.noData}</b></p>
           {[result.firstWatch,result.lastWatch].map((watch,i)=><p key={i}>{i?t.last:t.first}  ·  <b>{watch?.title||t.noData}</b>{watch&&'  ·  '+new Intl.DateTimeFormat(lang,{dateStyle:'short',timeStyle:'short'}).format(new Date(watch.timestamp))}</p>)}
         </article>
       </div>
       <div className="export"><div><h2>{t.save}</h2><p>{t.exportNote}</p>
         <p><strong>{year}  ·  {number(result.totalWatches)}</strong> {t.total}<br/>{topChannel?.label??t.noData}</p></div>
         <div className="actions"><button className="primary" onClick={()=>download(false)}>{t.summary}</button><button className="secondary" onClick={()=>download(true)}>{t.portrait}</button><button className="secondary" onClick={shareLink}>{t.share}</button>{actionMessage&&<p role="status">{actionMessage}</p>}</div>
       </div>
       <div className="aggregate-export">
         <p>{extra.anonymousNote}</p>
         <button className="secondary" onClick={()=>exportAnonymous(result,demo)}>{extra.anonymous}</button>
       </div>
       </>}
       <button className="link spaced" onClick={openUpload}>{t.again}</button>
     </section>}
   </main>
   {page!=='stories'&&<footer className="shell"><strong>REPLAY<span className="red">.</span></strong><span>{t.tagline}</span><button onClick={()=>goTo('privacy')}>{t.privacy}</button></footer>}
 </>;
}
