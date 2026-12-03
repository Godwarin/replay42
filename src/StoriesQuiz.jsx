import React from 'react';

const words = {
  ru: { title:'Угадай свой год', month:'В каком месяце ты чаще всего смотрел YouTube?', weekday:'В какой день недели ты чаще всего смотрел YouTube?', hour:'В какой час у тебя больше всего просмотров?', days:'Сколько дней ты смотрел YouTube за этот год?', correct:'Угадал!', reveal:'Правильный ответ', entries:'записей просмотров', active:'Дни с просмотрами' },
  uk: { title:'Вгадай свій рік', month:'У якому місяці ти найчастіше дивився YouTube?', weekday:'У який день тижня ти найчастіше дивився YouTube?', hour:'На яку годину припало найбільше переглядів?', days:'Скільки днів ти дивився YouTube за цей рік?', correct:'Вгадав!', reveal:'Правильна відповідь', entries:'записів перегляду', active:'Дні з переглядами' },
  en: { title:'Guess your year', month:'Which month had the most YouTube watch entries?', weekday:'Which day of the week had the most watch entries?', hour:'Which hour had the most watch entries?', days:'On how many days did you watch YouTube this year?', correct:'You got it!', reveal:'Correct answer', entries:'watch entries', active:'Days with watch entries' },
  bg: { title:'Познай своята година', month:'През кой месец гледа YouTube най-често?', weekday:'В кой ден от седмицата гледа YouTube най-често?', hour:'В кой час имаш най-много гледания?', days:'През колко дни гледа YouTube тази година?', correct:'Позна!', reveal:'Верен отговор', entries:'записа за гледане', active:'Дни с гледания' },
};

export function buildQuiz(result, lang) {
  if (!result.totalWatches) return null;
  const text = words[lang];
  const month = new Intl.DateTimeFormat(lang, {month:'long', timeZone:'UTC'});
  const weekday = new Intl.DateTimeFormat(lang, {weekday:'long', timeZone:'UTC'});
  const hour = new Intl.DateTimeFormat(lang, {hour:'numeric', minute:'2-digit', timeZone:'UTC'});
  const groups = [
    { type:'month', values:result.months, label:i=>month.format(new Date(Date.UTC(2025,i,1))) },
    { type:'weekday', values:result.weekdays, label:i=>weekday.format(new Date(Date.UTC(2025,0,5+i))) },
    { type:'hour', values:result.hours, label:i=>hour.format(new Date(Date.UTC(2025,0,1,i))) },
  ];
  for (const {type, values, label} of groups) {
    const ranked = values.map((value, index)=>({value,index})).sort((a,b)=>b.value-a.value);
    const [first, second] = ranked;
    if (first.value - second.value < Math.max(2, Math.ceil(first.value * 0.1))) continue;
    const choices = ranked.slice(0,3).sort((a,b)=>a.index-b.index).map(({index,value})=>({id:index,label:label(index),value}));
    return { text, question:text[type], choices, answer:choices.find(choice=>choice.id===first.index) };
  }

  const daysInYear = (Date.UTC(result.year+1,0,1) - Date.UTC(result.year,0,1)) / 86400000;
  const days = result.activeDays;
  const delta = Math.max(1, Math.round(days/5));
  const choices = days <= delta ? [days, days+delta, days+2*delta]
    : days+delta > daysInYear ? [days-2*delta, days-delta, days]
    : [days-delta, days, days+delta];
  const options = choices.map(value=>({id:value,label:value.toLocaleString(lang),value}));
  return { text, question:text.days, choices:options, answer:options.find(choice=>choice.id===days), daysInYear };
}

export default function StoriesQuiz({quiz, choice, onAnswer, lang}) {
  const answered = choice !== null;
  const {text, answer, choices, daysInYear} = quiz;
  const chart = daysInYear ? [{...answer,label:text.active}] : choices;
  const max = daysInYear || answer.value;
  return <div className="sr-quiz">
    <div>
      <p className="sr-kicker">{text.title}</p>
      <h1>{quiz.question}</h1>
    </div>
    {!answered ? <div className="sr-quiz-options" role="group" aria-label={quiz.question}>
      {choices.map(option=><button key={option.id} onClick={()=>onAnswer(option.id)}>{option.label}</button>)}
    </div> : <div className="sr-quiz-results">
      <p role="status">{choice===answer.id ? text.correct : text.reveal} <strong>{answer.label}</strong></p>
      <ul className="sr-quiz-chart" aria-label={quiz.question}>
        {chart.map(option=><li className={option.id===answer.id?'correct':''} key={option.id}>
          <div><span>{option.label}</span><b>{option.value.toLocaleString(lang)}</b></div>
          <span className="sr-quiz-bar" aria-hidden="true"><i style={{width:`${(option.value/max)*100}%`}}/></span>
        </li>)}
      </ul>
      {!daysInYear&&<p className="sr-quiz-units">{text.entries}</p>}
    </div>}
  </div>;
}
