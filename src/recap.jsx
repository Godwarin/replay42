import React from 'react';

export const recapCopy = {
  en: {
    calendar:'Activity calendar', bestMonth:'Your busiest month', comparison:'Compare years',
    interests:'Top channels by half-year', firstHalf:'January–June', secondHalf:'July–December',
    concentration:'Share of all watch entries', others:'Other or unknown channels',
    achievement:'Longest streak', profile:'Viewing habits', nightOwl:'Night owl',
    explorer:'Channel explorer', rewatcher:'Rewatcher', regular:'Channel regular',
    nightRule:'Share of watch entries between midnight and 5:59 a.m.',
    explorerRule:'New channels among the channels identified this year',
    rewatchRule:'Repeat entries among entries with a video ID',
    regularRule:'Share of all watch entries for the top identified channel',
    play:'Play stories', pause:'Pause stories', calendarList:'Read active dates', allMonths:'All months',
    inputLimit:'ZIP and loose files: up to 512 MiB in total.',
    partial:'Counts reflect the entries in the selected export.',
    skipToMain:'Skip to content', anonymous:'Download stats JSON',
    anonymousNote:'The JSON contains yearly totals and activity by month, weekday and hour. Video titles, channels, searches and individual dates are excluded.',
    steps:['YouTube and YouTube Music','History','ZIP · 2 GB · Export once','Download and import'],
  },
  ru: {
    calendar:'Календарь активности', bestMonth:'Самый активный месяц', comparison:'Сравнение лет',
    interests:'Топ каналов по полугодиям', firstHalf:'Январь–июнь', secondHalf:'Июль–декабрь',
    concentration:'Доля от всех записей просмотров', others:'Другие или неизвестные каналы',
    achievement:'Самая длинная серия', profile:'Привычки просмотра', nightOwl:'Ночной зритель',
    explorer:'Исследователь каналов', rewatcher:'Любитель пересматривать', regular:'Постоянный зритель',
    nightRule:'Доля записей просмотров с 00:00 до 05:59',
    explorerRule:'Доля новых каналов среди каналов, определённых за год',
    rewatchRule:'Доля повторных записей среди записей с ID видео',
    regularRule:'Доля всех записей просмотров, относящихся к главному известному каналу',
    play:'Запустить показ', pause:'Приостановить показ', calendarList:'Посмотреть активные даты', allMonths:'Все месяцы',
    inputLimit:'ZIP и отдельные файлы: до 512 МиБ суммарно.',
    partial:'Сравниваются записи из выбранного экспорта.',
    skipToMain:'К основному содержимому', anonymous:'Скачать статистику в JSON',
    anonymousNote:'В JSON попадут годовые итоги и активность по месяцам, дням недели и часам. Названия видео и каналов, поисковые фразы и даты отдельных записей исключены.',
    steps:['YouTube и YouTube Music','История','ZIP · 2 ГБ · Один экспорт','Скачивание и импорт'],
  },
  uk: {
    calendar:'Календар активності', bestMonth:'Найактивніший місяць', comparison:'Порівняння років',
    interests:'Провідні канали за півріччями', firstHalf:'Січень–червень', secondHalf:'Липень–грудень',
    concentration:'Частка від усіх записів переглядів', others:'Інші або невідомі канали',
    achievement:'Найдовша серія', profile:'Звички перегляду', nightOwl:'Нічний глядач',
    explorer:'Дослідник каналів', rewatcher:'Любитель переглядати повторно', regular:'Постійний глядач',
    nightRule:'Частка записів переглядів з 00:00 до 05:59',
    explorerRule:'Частка нових каналів серед каналів, які вдалося визначити за рік',
    rewatchRule:'Частка повторних записів серед записів з ID відео',
    regularRule:'Частка всіх записів переглядів для головного відомого каналу',
    play:'Почати показ', pause:'Призупинити показ', calendarList:'Переглянути активні дати', allMonths:'Усі місяці',
    inputLimit:'ZIP та окремі файли: до 512 МіБ загалом.',
    partial:'Порівнюються записи з вибраного експорту.',
    skipToMain:'До основного вмісту', anonymous:'Завантажити статистику в JSON',
    anonymousNote:'JSON містить річні підсумки й активність за місяцями, днями тижня та годинами. Назви відео й каналів, пошукові фрази та дати окремих записів вилучено.',
    steps:['YouTube та YouTube Music','Історія','ZIP · 2 ГБ · Один експорт','Завантаження й імпорт'],
  },
  bg: {
    calendar:'Календар на активността', bestMonth:'Най-активният ти месец', comparison:'Сравнение по години',
    interests:'Водещи канали по полугодия', firstHalf:'Януари–юни', secondHalf:'Юли–декември',
    concentration:'Дял от всички записи за гледане', others:'Други или неизвестни канали',
    achievement:'Най-дълга поредица', profile:'Навици при гледане', nightOwl:'Нощен зрител',
    explorer:'Откривател на канали', rewatcher:'Любител на повторенията', regular:'Редовен зрител',
    nightRule:'Дял на записите за гледане между 00:00 и 05:59',
    explorerRule:'Дял на новите канали сред разпознатите през годината',
    rewatchRule:'Дял на повторните записи сред записите с идентификатор на видеото',
    regularRule:'Дял от всички записи за гледане за водещия разпознат канал',
    play:'Пусни обзора', pause:'Пауза', calendarList:'Виж активните дати', allMonths:'Всички месеци',
    inputLimit:'ZIP и отделни файлове: до 512 MiB общо.',
    partial:'Сравняват се записите от избрания експорт.',
    skipToMain:'Към основното съдържание', anonymous:'Изтегли статистиката като JSON',
    anonymousNote:'JSON файлът съдържа годишните сборове и активност по месеци, дни от седмицата и часове. Заглавия, канали, заявки и датите на отделните записи са изключени.',
    steps:['YouTube и YouTube Music','История','ZIP · 2 GB · Еднократен експорт','Изтегляне и импорт'],
  },
};

export const dateLabel = (date, lang) => new Intl.DateTimeFormat(lang, {dateStyle:'medium'}).format(new Date(date + 'T12:00:00'));

export function viewerProfile(summary, labels, lang) {
  if (summary.totalWatches < 10) return null;
  const night = summary.hours.slice(0, 6).reduce((sum, count) => sum + count, 0) / summary.totalWatches;
  const top = summary.topChannels.find(channel => !channel.approximate);
  const candidates = [
    {label:labels.nightOwl, rule:labels.nightRule, share:night, threshold:.35},
    {label:labels.explorer, rule:labels.explorerRule, share:summary.uniqueChannels >= 5 ? summary.newChannelCount / summary.uniqueChannels : 0, threshold:.65},
    {label:labels.rewatcher, rule:labels.rewatchRule, share:summary.identifiableVideoWatches >= 10 ? 1 - summary.uniqueVideos / summary.identifiableVideoWatches : 0, threshold:.3},
    {label:labels.regular, rule:labels.regularRule, share:(top?.count ?? 0) / summary.totalWatches, threshold:.4},
  ];
  const match = candidates.find(candidate => candidate.share >= candidate.threshold);
  if (!match) return null;
  const percent = new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:1}).format(match.share);
  return {label:match.label, description:`${match.rule} · ${percent}`};
}

export function Calendar({summary, lang, labels, noData}) {
  const counts = new Map(summary.activityByDay.map(({date,count})=>[date,count]));
  const largest = Math.max(1, ...counts.values());
  const monthLabel = new Intl.DateTimeFormat(lang,{month:'short'});
  const fullDate = new Intl.DateTimeFormat(lang,{dateStyle:'long'});
  if (!counts.size) return <p>{noData}</p>;
  return <>
    <div className="calendar" aria-hidden="true">
      {Array.from({length:12},(_,month)=>{
        const monthStart = new Date(summary.year,month,1);
        const days = new Date(summary.year,month+1,0).getDate();
        return <div key={month} className="calendar-month">
          <strong>{monthLabel.format(monthStart)}</strong>
          <div className="calendar-days">
            {Array.from({length:(monthStart.getDay()+6)%7},(_,i)=><span key={`space${i}`} />)}
            {Array.from({length:days},(_,i)=>{
              const date = `${summary.year}-${String(month+1).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`;
              const count = counts.get(date) ?? 0;
              const level = count ? Math.ceil(Math.sqrt(count/largest)*4) : 0;
              return <span key={date} data-level={level} title={`${fullDate.format(new Date(summary.year,month,i+1))}: ${count}`} />;
            })}
          </div>
        </div>;
      })}
    </div>
    <details><summary>{labels.calendarList}</summary>
      <ul className="calendar-list">{summary.activityByDay.map(({date,count})=><li key={date}>{dateLabel(date,lang)} · {count.toLocaleString(lang)}</li>)}</ul>
    </details>
  </>;
}
