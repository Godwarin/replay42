import React from 'react';
import historyScreenshot from './guide/takeout-history.webp';
import formatScreenshot from './guide/takeout-json.webp';
import importScreenshot from './guide/replay-choose-files.png';

const copy = {
  ru: {
    historyAlt: 'В окне Google Takeout отмечена только строка «история».',
    formatAlt: 'В настройках форматов Google Takeout в строке «история» выбран JSON.',
    title: 'Как получить историю YouTube',
    intro: 'Google Takeout (Google Архиватор) скачивает копию истории из твоего аккаунта. Уже есть ZIP с историей или отдельный файл JSON либо HTML? Переходи сразу к импорту, повторный экспорт не нужен.',
    open: 'Открыть Google Takeout', zipHelp: 'Где взять ZIP?', importAction: 'Перейти к импорту', help: 'Справка Google Архиватора',
    screenshotAlt: 'На экране импорта RePlay белой рамкой выделена кнопка «Выбрать файлы».',
    steps: [
      ['Сними выбор со всех сервисов', 'Открой Google Takeout и войди в аккаунт, в котором смотришь YouTube. Вверху списка продуктов нажми «Отменить выбор всех».'],
      ['Выбери YouTube и YouTube Music', 'Найди «YouTube и YouTube Music» ближе к концу списка и поставь галочку справа от названия.'],
      ['Оставь только историю', 'В блоке YouTube нажми «Выбраны все данные YouTube». В открывшемся окне нажми «Отменить выбор», поставь галочку только возле «история» и нажми OK.'],
      ['Выбери JSON для истории', 'Открой настройки форматов в том же блоке YouTube. В строке «история» выбери JSON в выпадающем списке и нажми OK. Для нового экспорта рекомендуем JSON. Если уже скачал историю в HTML, RePlay её тоже прочитает.'],
      ['Настрой разовый ZIP-экспорт', 'Внизу списка продуктов нажми «Далее». Выбери получение ссылки по электронной почте, однократный экспорт и тип файла .zip. Максимальный размер части можно оставить по умолчанию.'],
      ['Создай экспорт и дождись письма', 'Нажми «Создать экспорт». Google готовит архив в фоне, это занимает от нескольких минут до нескольких дней. Вкладку можно закрыть.'],
      ['Скачай готовый ZIP', 'Когда Google сообщит, что экспорт готов, нажми «Скачать архив» в письме. При необходимости снова войди в аккаунт. Если Google разбил экспорт на несколько ZIP, скачай все части.'],
      ['Выбери файлы в RePlay', 'В RePlay нажми «Выбрать файлы» и выбери скачанный ZIP. Если частей несколько, выбери их вместе. Распаковывать архив не нужно. После обработки выбери год и открой Stories или аналитику.'],
    ],
  },
  uk: {
    historyAlt: 'У вікні Google Takeout позначено лише рядок «історія».',
    formatAlt: 'У налаштуваннях форматів Google Takeout для історії вибрано JSON.',
    title: 'Як отримати історію YouTube',
    intro: 'Google Takeout завантажує копію історії з твого облікового запису. Вже маєш ZIP з історією або окремий JSON чи HTML? Переходь до імпорту, повторний експорт не потрібен.',
    open: 'Відкрити Google Takeout', zipHelp: 'Де взяти ZIP?', importAction: 'Перейти до імпорту', help: 'Довідка Google Takeout',
    screenshotAlt: 'На екрані імпорту RePlay білою рамкою виділено кнопку вибору файлів. Знімок російською.',
    screenshotLanguage: 'Знімок інтерфейсу російською',
    steps: [
      ['Зніми вибір з усіх сервісів', 'Відкрий Google Takeout та увійди в обліковий запис, у якому дивишся YouTube. Угорі списку сервісів скасуй вибір усіх.'],
      ['Вибери YouTube і YouTube Music', 'Знайди YouTube і YouTube Music ближче до кінця списку та постав позначку праворуч від назви.'],
      ['Залиш лише історію', 'У блоці YouTube відкрий список даних, які входять до експорту. Зніми всі позначки, вибери лише історію та підтвердь.'],
      ['Вибери JSON для історії', 'У тому самому блоці YouTube відкрий налаштування форматів. У рядку історії заміни HTML на JSON і підтвердь. Для нового експорту радимо JSON. Уже завантажену історію в HTML RePlay теж прочитає.'],
      ['Налаштуй одноразовий ZIP-експорт', 'Перейди до наступного кроку внизу списку. Вибери отримання посилання електронною поштою, одноразовий експорт і тип файлу .zip. Максимальний розмір частини можна не змінювати.'],
      ['Створи експорт і дочекайся листа', 'Запусти експорт. Google готує архів у фоновому режимі від кількох хвилин до кількох днів. Вкладку можна закрити.'],
      ['Завантаж готовий ZIP', 'Відкрий лист від Google про готовність експорту та завантаж архів. За потреби знову увійди в обліковий запис. Якщо Google розділив експорт на кілька ZIP, завантаж усі частини.'],
      ['Вибери файли в RePlay', 'У RePlay натисни «Вибрати файли» й вибери завантажений ZIP. Якщо частин кілька, вибери їх разом. Розпаковувати архів не потрібно. Після обробки вибери рік і відкрий Stories або аналітику.'],
    ],
  },
  en: {
    historyAlt: 'Only the history checkbox is selected in Google Takeout.',
    formatAlt: 'JSON is selected for history in the Google Takeout format settings.',
    title: 'Get your YouTube history',
    intro: 'Google Takeout downloads a copy of the history in your Google account. Already have a ZIP with your history, or a standalone JSON or HTML file? Go straight to import. There’s no need to export again.',
    open: 'Open Google Takeout', zipHelp: 'Where do I get the ZIP?', importAction: 'Go to import', help: 'Google Takeout help',
    screenshotAlt: 'The Choose files button on the RePlay import screen is outlined in white. The screenshot is in Russian.',
    screenshotLanguage: 'Screenshot in Russian',
    steps: [
      ['Deselect all services', 'Open Google Takeout and sign in to the account you use for YouTube. At the top of the product list, select Deselect all.'],
      ['Select YouTube and YouTube Music', 'Find YouTube and YouTube Music near the bottom of the list and tick the box to the right of its name.'],
      ['Keep only history', 'In the YouTube section, open All YouTube data included. Clear the checkboxes, tick only history, and confirm.'],
      ['Set history to JSON', 'Open Multiple formats in the same YouTube section. Change history from HTML to JSON and confirm. We recommend JSON for a new export. RePlay also reads any HTML history you’ve already downloaded.'],
      ['Set up a one-time ZIP export', 'Choose Next step at the bottom of the product list. Select email delivery by download link, a one-time export, and the .zip file type. You can leave the maximum part size as it is.'],
      ['Create the export and wait for email', 'Select Create export. Google prepares the archive in the background, which can take minutes to days. You can close the tab.'],
      ['Download the ZIP', 'When Google emails you that your export is ready, use the download link. Sign in again if asked. If Google splits the export across several ZIPs, download all the parts.'],
      ['Choose the files in RePlay', 'Select Choose files in RePlay and pick the ZIP you downloaded. Select all parts together if there are several. You can leave them zipped. After import, choose a year and open Stories or analytics.'],
    ],
  },
  bg: {
    historyAlt: 'В Google Takeout е отметнат само редът за историята.',
    formatAlt: 'В настройките на Google Takeout форматът за историята е JSON.',
    title: 'Как да изтеглиш историята си от YouTube',
    intro: 'Google Takeout изтегля копие на историята от профила ти в Google. Вече имаш ZIP с историята или отделен JSON или HTML файл? Премини направо към импортиране. Ново експортиране не е нужно.',
    open: 'Отвори Google Takeout', zipHelp: 'Откъде да взема ZIP?', importAction: 'Към импортиране', help: 'Помощ за Google Takeout',
    screenshotAlt: 'Бутонът за избор на файлове в RePlay е ограден в бяло. Екранът е на руски.',
    screenshotLanguage: 'Екранна снимка на руски',
    steps: [
      ['Премахни избора на всички услуги', 'Отвори Google Takeout и влез в профила, който използваш в YouTube. В началото на списъка премахни избора на всички услуги.'],
      ['Избери YouTube и YouTube Music', 'Намери YouTube и YouTube Music към края на списъка и постави отметка вдясно от името.'],
      ['Остави само историята', 'В секцията на YouTube отвори списъка с данни за експортиране. Премахни всички отметки, избери само историята и потвърди.'],
      ['Избери JSON за историята', 'В същата секция отвори настройките на форматите. За историята смени HTML на JSON и потвърди. За нов експорт препоръчваме JSON. RePlay чете и вече изтеглена HTML история.'],
      ['Настрой еднократно експортиране в ZIP', 'Премини към следващата стъпка от края на списъка. Избери връзка за изтегляне по имейл, еднократно експортиране и тип .zip. Можеш да оставиш размера на частите по подразбиране.'],
      ['Създай експорта и изчакай имейла', 'Стартирай експортирането. Google подготвя архива във фонов режим от няколко минути до няколко дни. Можеш да затвориш раздела.'],
      ['Изтегли готовия ZIP', 'Когато Google изпрати имейл, че експортът е готов, използвай връзката за изтегляне. При нужда влез отново. Ако Google раздели експорта на няколко ZIP файла, изтегли всички части.'],
      ['Избери файловете в RePlay', 'Натисни „Избери файлове“ в RePlay и избери изтегления ZIP. Ако има няколко части, избери ги заедно. Не е нужно да ги разопаковаш. След обработката избери година и отвори Stories или аналитиката.'],
    ],
  },
};

export function archiveHelpLabel(lang) {
  return copy[lang].zipHelp;
}

export default function TakeoutGuide({lang, onImport}) {
  const guide = copy[lang];
  const previews = {
    2: { src: historyScreenshot, alt: guide.historyAlt, width: 421, height: 791, highlightHistory: true },
    3: { src: formatScreenshot, alt: guide.formatAlt, width: 553, height: 472 },
    7: { src: importScreenshot, alt: guide.screenshotAlt, width: 214, height: 76 },
  };
  return <section className="page shell narrow takeout-guide">
    <h1>{guide.title}</h1>
    <p className="lede">{guide.intro}</p>
    <div className="actions">
      <a className="primary" href={`https://takeout.google.com/?hl=${lang}`} target="_blank" rel="noreferrer">{guide.open}</a>
      <button className="secondary" onClick={onImport}>{guide.importAction}</button>
    </div>
    <ol className="guide-list">
      {guide.steps.map(([title, instruction], index) => {
        const preview = previews[index];
        return <li key={title}>
          <h2>{title}</h2>
          <p>{instruction}</p>
          {preview && <figure className="guide-preview">
            <div className="guide-image">
              <img src={preview.src} alt={preview.alt} width={preview.width} height={preview.height} loading="lazy" decoding="async"/>
              {preview.highlightHistory && <span className="guide-history-highlight" aria-hidden="true"/>}
            </div>
            {guide.screenshotLanguage && <figcaption>{guide.screenshotLanguage}</figcaption>}
          </figure>}
        </li>;
      })}
    </ol>
    <div className="actions">
      <button className="primary" onClick={onImport}>{guide.importAction}</button>
      <a className="link" href={`https://support.google.com/accounts/answer/3024190?hl=${lang}`} target="_blank" rel="noreferrer">{guide.help}</a>
    </div>
  </section>;
}
