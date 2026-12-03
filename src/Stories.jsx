import React, { useEffect, useRef, useState } from 'react';
import StoriesQuiz, { buildQuiz } from './StoriesQuiz.jsx';
import { FortyTwo } from './components/FortyTwo/FortyTwo.jsx';
import { dateLabel, viewerProfile } from './recap.jsx';
import { exportStory } from './storyExport.js';
import './stories.css';

const words = {
  ru: {start:'ТВОЙ ГОД В YOUTUBE', chapters:'Личная история в цифрах', views:'ЗАПИСЕЙ ПРОСМОТРОВ', different:'уникальных видео', channels:'ТВОИ КАНАЛЫ', videos:'ТВОИ ВИДЕО', top:'ПЯТЬ ЛИДЕРОВ', monthly:'РИТМ ГОДА', monthlySub:'Активность по месяцам', hour:'КОГДА ТЫ СМОТРЕЛ', hours:'записей с 00:00 до 05:59', streak:'ДНЕЙ ПОДРЯД', streakSub:'Твоя самая длинная серия активных дней', character:'ТВОЙ СТИЛЬ', searches:'ТВОИ ЗАПРОСЫ', finish:'ЭТО БЫЛ ТВОЙ', recap:'ТВОЙ ГОД', export:'Экспорт', done:'Готово', empty:'Недостаточно данных', closeMenu:'Закрыть меню', hint:'КАРТОЧКА · PNG', hintDesc:'В карточке будут данные текущего экрана.', topChannel:'Топ-канал', active:'активных дней', prev:'Предыдущий экран', next:'Следующий экран', art:'Фирменная иллюстрация профиля', day:'ДЕНЬ', night:'НОЧЬ'},
  en: {start:'YOUR YEAR ON YOUTUBE', chapters:'A personal story in numbers', views:'WATCH ENTRIES', different:'unique videos', channels:'YOUR CHANNELS', videos:'YOUR VIDEOS', top:'THE TOP FIVE', monthly:'THE RHYTHM OF YOUR YEAR', monthlySub:'Activity by month', hour:'WHEN YOU WATCHED', hours:'entries from 00:00 to 05:59', streak:'DAYS IN A ROW', streakSub:'Your longest active streak', character:'YOUR STYLE', searches:'YOUR SEARCHES', finish:'THAT WAS YOUR', recap:'YOUR YEAR', export:'Export', done:'Done', empty:'Not enough data', closeMenu:'Close menu', hint:'CARD · PNG', hintDesc:'The card includes data from this screen.', topChannel:'Top channel', active:'active days', prev:'Previous slide', next:'Next slide', art:'Profile illustration', day:'DAY', night:'NIGHT'},
  uk: {start:'ТВІЙ РІК У YOUTUBE', chapters:'Особиста історія в цифрах', views:'ЗАПИСІВ ПЕРЕГЛЯДІВ', different:'унікальних відео', channels:'ТВОЇ КАНАЛИ', videos:'ТВОЇ ВІДЕО', top:'П’ЯТІРКА ЛІДЕРІВ', monthly:'РИТМ РОКУ', monthlySub:'Активність за місяцями', hour:'КОЛИ ТИ ДИВИВСЯ', hours:'записів з 00:00 до 05:59', streak:'ДНІВ ПОСПІЛЬ', streakSub:'Твоя найдовша серія активних днів', character:'ТВІЙ СТИЛЬ', searches:'ТВОЇ ЗАПИТИ', finish:'ТАКИМ БУВ ТВІЙ', recap:'ТВІЙ РІК', export:'Експорт', done:'Готово', empty:'Недостатньо даних', closeMenu:'Закрити меню', hint:'КАРТКА · PNG', hintDesc:'Картка міститиме дані цього екрана.', topChannel:'Топ канал', active:'активних днів', prev:'Попередній екран', next:'Наступний екран', art:'Ілюстрація профілю', day:'ДЕНЬ', night:'НІЧ'},
  bg: {start:'ТВОЯТА ГОДИНА В YOUTUBE', chapters:'Личната ти история в числа', views:'ЗАПИСА ЗА ГЛЕДАНЕ', different:'различни видеоклипа', channels:'ТВОИТЕ КАНАЛИ', videos:'ТВОИТЕ ВИДЕОКЛИПОВЕ', top:'ПЕТТЕ ЛИДЕРА', monthly:'РИТЪМЪТ НА ГОДИНАТА', monthlySub:'Активност по месеци', hour:'КОГА ГЛЕДАШ', hours:'записа между 00:00 и 05:59', streak:'ПОРЕДНИ ДНИ', streakSub:'Най-дългата ти активна поредица', character:'ТВОЯТ СТИЛ', searches:'ТВОИТЕ ТЪРСЕНИЯ', finish:'ТОВА БЕ ТВОЯТ', recap:'ТВОЯТА ГОДИНА', export:'Експорт', done:'Готово', empty:'Няма достатъчно данни', closeMenu:'Затвори менюто', hint:'КАРТА · PNG', hintDesc:'Картата съдържа данните от този екран.', topChannel:'Водещ канал', active:'активни дни', prev:'Предишен екран', next:'Следващ екран', art:'Илюстрация на профила', day:'ДЕН', night:'НОЩ'}
};

function Counter({value, lang}) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(value); return; }
    let frame; let start;
    const animate = time => {
      start ??= time;
      const progress = Math.min((time-start)/850,1);
      setShown(Math.round(value * (1-(1-progress)**3)));
      if (progress<1) frame=requestAnimationFrame(animate);
    };
    frame=requestAnimationFrame(animate);
    return ()=>cancelAnimationFrame(frame);
  },[value]);
  return <>{shown.toLocaleString(lang)}</>;
}

function Globe({variant='orbit'}) {
  const isNight=variant==='night';
  const isExplorer=variant==='explorer';
  const isRewatch=variant==='rewatch';
  const isRegular=variant==='regular';
  return <svg className={'sr-illustration sr-art-'+variant} viewBox="0 0 360 360" role="presentation" aria-hidden="true">
    <defs><pattern id="story-dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#ec3030"/></pattern></defs>
    <circle cx="180" cy="180" r="144" fill="url(#story-dots)" opacity=".55"/>
    <circle cx="180" cy="180" r="120" fill="#0b0b0b" stroke="#f04141" strokeWidth="2"/>
    <ellipse cx="180" cy="180" rx="72" ry="120" fill="none" stroke="#e44444" strokeWidth="1.2"/>
    <ellipse cx="180" cy="180" rx="120" ry="48" fill="none" stroke="#e44444" strokeWidth="1.2"/>
    <path d="M37 180h286M180 37v286M78 78l204 204M282 78 78 282" fill="none" stroke="#a53131" strokeWidth="1"/>
    {isNight&&<><circle cx="180" cy="180" r="62" fill="#f3f0e9"/><circle cx="207" cy="153" r="55" fill="#0b0b0b"/><path d="M92 101h24m-12-12v24M259 220h20m-10-10v20" stroke="#fff" strokeWidth="3"/></>}
    {isExplorer&&<><path d="M180 104l30 76-30 76-30-76z" fill="#f0eee7"/><path d="M180 104v76h30z" fill="#f13b3b"/><circle cx="180" cy="180" r="13" fill="#ee3030"/></>}
    {isRewatch&&<><path d="M120 159a65 65 0 0 1 112-30l15-14v47h-48l16-15a42 42 0 0 0-73 20zm120 42a65 65 0 0 1-112 30l-15 14v-47h48l-16 15a42 42 0 0 0 73-20z" fill="#f3f0e9"/></>}
    {isRegular&&<><path d="M180 99l20 52 56 3-44 35 15 54-47-31-47 31 15-54-44-35 56-3z" fill="#f3f0e9"/><circle cx="180" cy="180" r="14" fill="#e52b31"/></>}
    {!isNight&&!isExplorer&&!isRewatch&&!isRegular&&<><circle cx="180" cy="180" r="25" fill="#ee3030"/><circle cx="180" cy="180" r="8" fill="#111"/></>}
    <circle cx="275" cy="100" r="9" fill="#f3f0e9"/>
  </svg>;
}

function Ranking({items, lang, empty}) {
  if (!items.length) return <p className="sr-empty">{empty}</p>;
  const max=items[0].count || 1;
  return <ol className="sr-ranking">{items.slice(0,5).map((item,i)=><li key={item.key} style={{'--rank-index':i,'--rank-width':`${item.count/max*100}%`}}>
    <span className="sr-rank-no">{String(i+1).padStart(2,'0')}</span>
    <div className="sr-rank-content"><details><summary className="sr-rank-name">{item.label}{item.approximate?' ≈':''}</summary><p className="sr-full-name">{item.label}{item.approximate?' ≈':''}</p></details><span className="sr-rank-bar"/></div>
    <strong>{item.count.toLocaleString(lang)}</strong>
  </li>)}</ol>;
}

function Monthly({values, lang}) {
  const max=Math.max(1,...values);
  const labels=values.map((_,i)=>new Intl.DateTimeFormat(lang,{month:'short'}).format(new Date(2025,i,1)));
  return <div className="sr-month-chart" role="img" aria-label={values.map((v,i)=>`${labels[i]}: ${v}`).join(', ')}>
    {values.map((v,i)=><div className="sr-month-column" key={i}><div className="sr-month-amount">{v>0?v.toLocaleString(lang):''}</div><div className="sr-month-bar" style={{'--bar-height':`${v/max*100}%`,'--bar-index':i}}/><small>{labels[i]}</small></div>)}
  </div>;
}

function TimeCircle({hours, lang, w}) {
  const total=hours.reduce((a,b)=>a+b,0);
  const night=hours.slice(0,6).reduce((a,b)=>a+b,0);
  const percent=total ? night/total:0;
  return <div className="sr-time-layout">
    <div className="sr-time-ring" style={{'--night':`${percent*100}%`}}><span><b>{(percent*100).toLocaleString(lang,{maximumFractionDigits:1})}%</b><small>{w.night}</small></span></div>
    <div className="sr-time-caption"><span className="sr-key"><i/>{w.night} 00—06</span><span className="sr-key sr-key-day"><i/>{w.day} 06—24</span><p>{night.toLocaleString(lang)} {w.hours}</p></div>
  </div>;
}

function StreakCalendar({streak, lang}) {
  if (!streak) return null;
  const day=86400000;
  const [y,m,d]=streak.start.split('-').map(Number);
  const start=Date.UTC(y,m-1,d);
  const count=Math.min(streak.days,35);
  return <div className="sr-streak-grid" aria-label={`${dateLabel(streak.start,lang)} – ${dateLabel(streak.end,lang)}`}>
    {Array.from({length:count},(_,i)=><span key={i} style={{'--cell-index':i}}>{new Date(start+i*day).getUTCDate()}</span>)}
    {streak.days>count&&<b>+{streak.days-count}</b>}
  </div>;
}

export default function Stories({result, year, lang, t, extra, s, demo, onClose, onDetails}) {
  const w=words[lang] || words.en;
  const [index,setIndex]=useState(0);
  const [quizChoice,setQuizChoice]=useState(null);
  const [playing,setPlaying]=useState(false);
  const [menu,setMenu]=useState(false);
  const [error,setError]=useState('');
  const [visible,setVisible]=useState(!document.hidden);
  const touch=useRef(null);
  const root=useRef(null);
  const closeMenu=useRef(null);
  const previousFocus=useRef(null);
  const profile=viewerProfile(result,extra,lang);
  const quiz=buildQuiz(result,lang);
  const slides=[
    {type:'intro',k:w.start,v:String(year),sub:w.chapters},
    {type:'count',k:w.views,v:result.totalWatches,sub:`${result.uniqueVideos.toLocaleString(lang)} ${w.different}`},
    result.topChannels.length&&{type:'channels',k:w.channels,v:w.top,items:result.topChannels,sub:t.warn},
    result.topVideos.length&&{type:'videos',k:w.videos,v:w.top,items:result.topVideos,sub:t.warn},
    quiz&&{type:'quiz',k:quiz.text.title,v:quiz.question},
    result.totalWatches>0&&{type:'months',k:w.monthly,v:w.monthlySub,chart:result.months},
    result.totalWatches>0&&{type:'hours',k:w.hour,v:w.night,chart:result.hours},
    result.longestStreak&&{type:'streak',k:w.streak,v:result.longestStreak.days,sub:w.streakSub},
    profile&&{type:'profile',k:w.character,v:profile.label,sub:profile.description},
    result.topSearches.length&&{type:'searches',k:w.searches,v:result.topSearches[0].label,sub:`${result.totalSearches.toLocaleString(lang)} ${t.searchCount}`},
    {type:'final',k:w.finish,v:String(year),sub:t.tagline}
  ].filter(Boolean);
  const current=slides[index], final=index===slides.length-1;
  const waitingForQuiz=current.type==='quiz'&&quizChoice===null;
  const move=delta=>{setMenu(false);setError('');setIndex(i=>Math.max(0,Math.min(slides.length-1,i+delta)));};
  useEffect(()=>{
    root.current?.focus({preventScroll:true});
    const old=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const handle=event=>{
      if(event.key==='Escape'){ if(menu) setMenu(false); else onClose(); return; }
      if(menu||event.altKey||event.ctrlKey||event.metaKey||event.target?.closest?.('input,textarea,select'))return;
      if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();move(event.key==='ArrowRight'?1:-1);}
    };
    window.addEventListener('keydown',handle);
    return()=>{document.body.style.overflow=old;window.removeEventListener('keydown',handle)};
  },[menu,onClose,slides.length]);
  useEffect(()=>{
    if(!playing||final||menu||waitingForQuiz) return;
    let timer;
    const schedule=()=>{clearTimeout(timer);if(!document.hidden)timer=setTimeout(()=>move(1),9000)};
    schedule();document.addEventListener('visibilitychange',schedule);
    return()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',schedule)};
  },[index,playing,final,menu,waitingForQuiz]);
  useEffect(()=>{
    const handle=()=>setVisible(!document.hidden);
    document.addEventListener('visibilitychange',handle);
    return()=>document.removeEventListener('visibilitychange',handle);
  },[]);
  useEffect(()=>{
    if(!menu) return;
    previousFocus.current=document.activeElement;
    closeMenu.current?.focus();
    return()=>previousFocus.current?.focus();
  },[menu]);
  const profileVariant=profile?.label===extra.nightOwl?'night':profile?.label===extra.explorer?'explorer':profile?.label===extra.rewatcher?'rewatch':profile?.label===extra.regular?'regular':'orbit';
  const short=(value)=>value.length>60?value.slice(0,59)+'…':value;
  const save=async()=>{
    setError('');
    const exported={...current};
    if(current.type==='quiz') {
      exported.v=quiz.answer.label;
      exported.sub=quiz.question;
    }
    if(current.items) exported.items=current.items.slice(0,5).map(x=>({...x,label:short(x.label)}));
    if(current.type==='final') exported.sub=`${result.totalWatches.toLocaleString(lang)} ${t.total} · ${result.activeDays.toLocaleString(lang)} ${w.active} · ${w.topChannel}: ${short(result.topChannels[0]?.label||w.empty)}`;
    if(typeof exported.v==='string' && !current.items) exported.v=short(exported.v);
    try { await exportStory({slide:exported,year,index,demoLabel:demo?t.demoLabel:undefined}); }
    catch { setError(s.exportError); }
  };
  return <section ref={root} tabIndex={-1} className="replay-stories" aria-label={t.stories}
    onTouchStart={event=>{touch.current={x:event.touches[0].clientX,y:event.touches[0].clientY};}}
    onTouchEnd={event=>{if(!touch.current||menu)return; const dx=event.changedTouches[0].clientX-touch.current.x, dy=event.changedTouches[0].clientY-touch.current.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);touch.current=null;}}>
    <div className="sr-progress" aria-label={`${index+1} / ${slides.length}`}>{slides.map((_,i)=><span key={i} className={i<index?'active':''}>{i===index&&<i key={`${index}-${playing}-${menu}-${visible}-${waitingForQuiz}`} className={playing&&!menu&&!final&&!waitingForQuiz&&visible?'running':'current'}/>}</span>)}</div>
    <header className="sr-header"><div className="sr-brand">RE<span>▶</span>LAY <small>/ {year}</small></div><div className="sr-actions"><button onClick={()=>setPlaying(v=>!v)} disabled={final} aria-pressed={playing&&!final}>{playing&&!final?extra.pause:extra.play}</button><button onClick={()=>setMenu(true)} disabled={waitingForQuiz}>{w.export}</button><button className="sr-close" onClick={onClose} aria-label={t.close}>✕</button></div></header>
    <main key={index} className={`sr-stage sr-slide-${current.type}`} aria-live={playing?'off':'polite'}>
      {current.type==='intro'&&<><div className="sr-intro-copy"><p className="sr-kicker">{current.k}</p><h1>{year}</h1><p>{current.sub}</p></div><div className="sr-intro-mark"><FortyTwo style={{height:'100%',width:'100%'}} fontSize={12} fps={12}/></div><span className="sr-side-label">YOUR STORY / REPLAY</span></>}
      {current.type==='count'&&<><div className="sr-orbit"><Globe/></div><div className="sr-count-copy"><p className="sr-kicker">{current.k}</p><h1><Counter value={current.v} lang={lang}/></h1><p>{current.sub}</p></div><div className="sr-index-line">REPLAY / {year}</div></>}
      {(current.type==='channels'||current.type==='videos')&&<><div className="sr-list-head"><span className="sr-kicker">{current.k}</span><h1>{current.v}</h1><p>{current.sub}</p></div><Ranking items={current.items} lang={lang} empty={w.empty}/><div className="sr-list-graphic" aria-hidden="true">✦</div></>}
      {current.type==='quiz'&&<StoriesQuiz quiz={quiz} choice={quizChoice} onAnswer={setQuizChoice} lang={lang}/>}
      {current.type==='months'&&<><div className="sr-chart-head"><span className="sr-kicker">{current.k}</span><h1>{current.v}</h1></div><Monthly values={current.chart} lang={lang}/></>}
      {current.type==='hours'&&<><div className="sr-chart-head"><span className="sr-kicker">{current.k}</span><h1>{t.night}</h1></div><TimeCircle hours={current.chart} lang={lang} w={w}/></>}
      {current.type==='streak'&&<><div className="sr-streak-copy"><span className="sr-kicker">{current.sub}</span><h1><Counter value={current.v} lang={lang}/></h1><p>{current.k}</p><small>{dateLabel(result.longestStreak.start,lang)} — {dateLabel(result.longestStreak.end,lang)}</small></div><StreakCalendar streak={result.longestStreak} lang={lang}/></>}
      {current.type==='profile'&&<><div className="sr-profile-art"><Globe variant={profileVariant}/></div><div className="sr-profile-copy"><span className="sr-kicker">{current.k}</span><h1>{current.v}</h1><p>{current.sub}</p></div></>}
      {current.type==='searches'&&<><div className="sr-search-sign" aria-hidden="true">⌕</div><div className="sr-search-copy"><span className="sr-kicker">{current.k}</span><h1>{current.v}</h1><p>{current.sub}</p></div></>}
      {current.type==='final'&&<><div className="sr-final-main"><span className="sr-kicker">{current.k}</span><h1>{year}</h1><p>{current.sub}</p></div><div className="sr-final-stats"><div><b>{result.totalWatches.toLocaleString(lang)}</b><span>{t.total}</span></div><div><b>{result.activeDays.toLocaleString(lang)}</b><span>{w.active}</span></div><div><b>{result.topChannels[0]?.label||w.empty}</b><span>{w.topChannel}</span></div></div><div className="sr-final-actions"><button onClick={onDetails}>{t.details}</button><button onClick={()=>{setIndex(0);setPlaying(false);setQuizChoice(null)}}>{t.restart}</button></div></>}
    </main>
    <footer className="sr-footer"><button onClick={()=>move(-1)} disabled={index===0} aria-label={w.prev}>← <span>{t.prev}</span></button><span>{String(index+1).padStart(2,'0')} / {String(slides.length).padStart(2,'0')}</span><button onClick={()=>move(1)} disabled={final} aria-label={w.next}><span>{t.next}</span> →</button></footer>
    {menu&&<div className="sr-menu-backdrop" onClick={()=>setMenu(false)}><div className="sr-menu" role="dialog" aria-modal="true" aria-label={w.export} onClick={event=>event.stopPropagation()} onKeyDown={event=>{if(event.key!=='Tab')return; const buttons=[...event.currentTarget.querySelectorAll('button:not(:disabled)')];const first=buttons[0],last=buttons.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}}><button ref={closeMenu} className="sr-menu-close" onClick={()=>setMenu(false)} aria-label={w.closeMenu}>✕</button><span className="sr-kicker">{w.hint}</span><h2>{s.save}</h2><p>{w.hintDesc}</p><button className="sr-download" onClick={save}>{s.save}</button>{error&&<p role="alert">{error}</p>}</div></div>}
  </section>;
}
