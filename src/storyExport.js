import mark from './components/FortyTwo/42-preview.png';

/** Draw the currently visible slide only. Nothing leaves the browser. */
export async function exportStory({ slide, year, index, demoLabel }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('CANVAS_UNAVAILABLE');
  ctx.fillStyle = '#090909';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#e22222';
  ctx.fillRect(0, 0, 20, canvas.height);
  ctx.fillStyle = '#f5f5f5';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText('REPLAY', 82, 120);
  ctx.font = '32px sans-serif';
  ctx.fillStyle = '#bdbdbd';
  ctx.fillText(String(year), 82, 180);
  ctx.font = 'bold 36px sans-serif';
  ctx.fillStyle = '#ff5555';
  drawLines(ctx, String(slide.k), 82, 390, 916, 50, 3);

  const value = String(slide.v ?? '');
  ctx.fillStyle = '#f5f5f5';
  ctx.font = `bold ${value.length > 35 ? 68 : value.length > 14 ? 90 : 160}px sans-serif`;
  const valueBottom = drawLines(ctx, value, 82, 610, 916, value.length > 35 ? 92 : value.length > 14 ? 112 : 170, slide.items ? 2 : 7);

  let subTop = Math.max(980, valueBottom + 100);
  if (slide.items?.length) {
    ctx.fillStyle = '#f5f5f5';
    ctx.font = 'bold 42px sans-serif';
    slide.items.slice(0,5).forEach((item, i) => {
      const line = `${i+1}. ${item.label}${item.approximate?' ≈':''} · ${item.count}`;
      drawLines(ctx,line,82,800+i*125,916,50,2);
    });
    subTop = 1470;
  }
  if (slide.chart?.length) {
    const max = Math.max(1, ...slide.chart);
    const width = 916 / slide.chart.length;
    ctx.fillStyle = '#e22222';
    slide.chart.forEach((value, i) => {
      const height = Math.max(3, value / max * 430);
      ctx.fillRect(82 + i * width, 1050 - height, Math.max(2, width - 7), height);
    });
    subTop = 1150;
  }
  ctx.fillStyle = '#bdbdbd';
  ctx.font = '36px sans-serif';
  drawLines(ctx, String(slide.sub || ''), 82, subTop, 916, 52, 4);
  if (demoLabel) {
    ctx.fillStyle = '#ff5555';
    ctx.font = 'bold 26px sans-serif';
    drawLines(ctx, demoLabel, 82, 1575, 800, 40, 2);
  }
  try {
    const image = new Image();
    image.src = mark;
    await image.decode();
    const width = 220;
    ctx.drawImage(image, 780, 1570, width, width * image.naturalHeight / image.naturalWidth);
  } catch { /* An image failure must not stop the download. */ }
  ctx.fillStyle = '#bdbdbd';
  ctx.font = '26px sans-serif';
  ctx.fillText('REPLAY', 82, 1800);
  await saveCanvas(canvas, `replay-${year}-story-${String(index + 1).padStart(2, '0')}.png`);
}

export async function exportSummary({ result, labels, lang, demo, portrait }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = portrait ? 1920 : 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('CANVAS_UNAVAILABLE');
  ctx.fillStyle = '#090909';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#e22222';
  ctx.fillRect(0, 0, 22, canvas.height);
  ctx.fillStyle = '#f5f5f5';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('REPLAY', 80, 115);
  ctx.font = 'bold 210px sans-serif';
  ctx.fillText(String(result.year), 70, portrait ? 450 : 330);
  ctx.fillStyle = '#ff5555';
  ctx.font = 'bold 160px sans-serif';
  ctx.fillText(result.totalWatches.toLocaleString(lang), 75, portrait ? 760 : 570, 925);
  ctx.fillStyle = '#f5f5f5';
  ctx.font = '42px sans-serif';
  ctx.fillText(labels.total, 80, portrait ? 830 : 640, 920);
  ctx.font = '36px sans-serif';
  ctx.fillText(labels.favChannel, 80, portrait ? 1040 : 755, 920);
  ctx.font = 'bold 50px sans-serif';
  const channel = result.topChannels[0];
  drawLines(ctx, channel ? channel.label + (channel.approximate ? ' ≈' : '') : labels.noData, 80, portrait ? 1110 : 825, 905, 60, 2);
  ctx.font = '28px sans-serif';
  ctx.fillText(demo ? labels.demoLabel : labels.tagline, 80, canvas.height - 65, 690);
  try {
    const image = new Image();
    image.src = mark;
    await image.decode();
    ctx.drawImage(image, 805, canvas.height - 135, 195, 195 * image.naturalHeight / image.naturalWidth);
  } catch { /* The card remains readable without the graphic. */ }
  await saveCanvas(canvas, `replay-${result.year}${portrait ? '-story' : ''}.png`);
}

async function saveCanvas(canvas, filename) {
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('EXPORT_FAILED');
  saveBlob(blob, filename);
}

export function exportAnonymous(result, demo) {
  const data = {
    format:'RePlay aggregate statistics v1',
    demo,
    year:result.year,
    yearTotals:result.yearTotals,
    uniqueVideosIdentified:result.uniqueVideos,
    uniqueChannelsIdentified:result.uniqueChannels,
    watchEntriesByMonth:result.months,
    watchEntriesByWeekdaySundayFirst:result.weekdays,
    watchEntriesByHour:result.hours,
  };
  saveBlob(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),`replay-${result.year}-stats.json`);
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/** Render wrapped lines and clip with an ellipsis to keep text within the card. */
export function drawLines(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const token of tokens) {
    let remaining = token;
    while (remaining) {
      const candidate = line ? `${line} ${remaining}` : remaining;
      if (ctx.measureText(candidate).width <= maxWidth) { line = candidate; break; }
      if (line) { lines.push(line); line = ''; continue; }
      let low = 1, high = remaining.length;
      while (low < high) {
        const mid = Math.ceil((low + high) / 2);
        if (ctx.measureText(remaining.slice(0, mid)).width <= maxWidth) low = mid;
        else high = mid - 1;
      }
      const cut = low;
      lines.push(remaining.slice(0, cut));
      remaining = remaining.slice(cut);
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let last = lines[maxLines - 1];
    while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    lines[maxLines - 1] = `${last}…`;
  }
  lines.forEach((value, i) => ctx.fillText(value, x, y + i * lineHeight));
  return y + Math.max(0, lines.length - 1) * lineHeight;
}
