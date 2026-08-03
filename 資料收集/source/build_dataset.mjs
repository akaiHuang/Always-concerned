import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const collectionRoot = path.resolve(scriptDir, '..');
const inputs = [
  { file: 'north.json', region: '北部', count: 34, prefix: 'N' },
  { file: 'central.json', region: '中部', count: 33, prefix: 'C' },
  { file: 'south.json', region: '南部', count: 33, prefix: 'S' },
];

const requiredFields = [
  'id', 'region', 'locality', 'age', 'persona', 'living_arrangement',
  'conditions', 'functional_constraints', 'digital_comfort',
  'privacy_concern', 'content_preferences', 'day', 'primary_value',
];
const requiredEventFields = [
  'time', 'life', 'trigger', 'privacy_state', 'ai', 'elder',
  'system_action', 'safety_boundary',
];
const allowedPrivacyStates = new Set(['關閉', '環境節律', '即時對話', '緊急確認']);
const conditionAliases = new Map([
  ['COPD', '慢性阻塞性肺病'],
  ['糖尿病', '第二型糖尿病'],
  ['慢性腎病第三期', '慢性腎病'],
  ['失眠', '睡眠問題'],
  ['焦慮', '焦慮症'],
  ['憂鬱', '憂鬱症'],
  ['聽力下降', '聽力退化'],
  ['輕度失智', '輕度認知障礙／失智'],
  ['輕度認知障礙', '輕度認知障礙／失智'],
  ['癌後照護', '癌症治療後照護'],
  ['乳癌後照護', '癌症治療後照護'],
  ['乳癌治療後照護', '癌症治療後照護'],
  ['大腸癌治療後照護', '癌症治療後照護'],
  ['肺癌治療後照護', '癌症治療後照護'],
]);

const people = [];
const errors = [];

for (const input of inputs) {
  const inputPath = path.join(scriptDir, input.file);
  if (!fs.existsSync(inputPath)) {
    errors.push(`缺少 ${input.file}`);
    continue;
  }
  const rows = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  if (!Array.isArray(rows)) errors.push(`${input.file} 不是 JSON array`);
  if (rows.length !== input.count) errors.push(`${input.file} 應為 ${input.count} 位，實際 ${rows.length}`);

  rows.forEach((person, index) => {
    const expectedId = `${input.prefix}${String(index + 1).padStart(2, '0')}`;
    if (person.id !== expectedId) errors.push(`${input.file}[${index}] id 應為 ${expectedId}，實際 ${person.id}`);
    if (person.region !== input.region) errors.push(`${person.id} region 應為 ${input.region}`);
    for (const field of requiredFields) {
      if (person[field] === undefined || person[field] === null || person[field] === '') errors.push(`${person.id} 缺少 ${field}`);
    }
    if (!Number.isInteger(person.age) || person.age < 65 || person.age > 100) errors.push(`${person.id} age 不合理：${person.age}`);
    for (const field of ['conditions', 'functional_constraints', 'content_preferences']) {
      if (!Array.isArray(person[field]) || person[field].length === 0) errors.push(`${person.id} ${field} 必須是非空 array`);
    }
    if (!Array.isArray(person.day) || person.day.length < 4) errors.push(`${person.id} day 至少 4 個時段`);
    else {
      const dayParts = new Set();
      person.day.forEach((event, eventIndex) => {
        for (const field of requiredEventFields) {
          if (event[field] === undefined || event[field] === null || event[field] === '') errors.push(`${person.id} day[${eventIndex}] 缺少 ${field}`);
        }
        if (!allowedPrivacyStates.has(event.privacy_state)) errors.push(`${person.id} day[${eventIndex}] privacy_state 不合法：${event.privacy_state}`);
        const hour = Number.parseInt(String(event.time).split(':')[0], 10);
        if (!Number.isInteger(hour) || hour < 0 || hour > 23) errors.push(`${person.id} day[${eventIndex}] time 不合法：${event.time}`);
        else if (hour >= 5 && hour < 10) dayParts.add('morning');
        else if (hour >= 10 && hour < 16) dayParts.add('noon');
        else if (hour >= 16 && hour < 21) dayParts.add('evening');
        else dayParts.add('night');
      });
      for (const part of ['morning', 'noon', 'evening', 'night']) {
        if (!dayParts.has(part)) errors.push(`${person.id} 缺少 ${part} 時段`);
      }
      const journeyText = person.day.map((event) => `${event.life}${event.trigger}${event.ai}${event.system_action}`).join('');
      if (!/(藥|血壓|血糖|健康|症狀|復健|量測|回診)/.test(journeyText)) errors.push(`${person.id} 缺少用藥或健康互動`);
      if (!/(新聞|音樂|活動|節目|聊天|心情|陪伴|興趣|故事|球賽|戲曲)/.test(journeyText)) errors.push(`${person.id} 缺少心理、陪伴或內容互動`);
    }
    people.push(person);
  });
}

const ids = new Set();
for (const person of people) {
  if (ids.has(person.id)) errors.push(`重複 id：${person.id}`);
  ids.add(person.id);
}
if (people.length !== 100) errors.push(`總數應為 100，實際 ${people.length}`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const countValues = (values) => {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-Hant'));
};

const regionCounts = Object.fromEntries(countValues(people.map((p) => p.region)));
const normalizeCondition = (condition) => conditionAliases.get(condition) || condition;
const conditionCounts = countValues(people.flatMap((p) => p.conditions.map(normalizeCondition)));
const classifyLivingArrangement = (value) => {
  if (value.includes('獨居')) return '獨居';
  if (value.includes('女兒') || value.includes('兒子') || value.includes('子女') || value.includes('孫')) return '與子女／多代同住';
  if (value.includes('配偶') || value.includes('伴侶')) return '與配偶／伴侶同住';
  if (value.includes('看護') || value.includes('照護者')) return '與照護者同住';
  return '與其他親友同住';
};
const livingCounts = countValues(people.map((p) => classifyLivingArrangement(p.living_arrangement)));
const privacyCounts = countValues(people.flatMap((p) => p.day.map((event) => event.privacy_state)));
const contentCounts = countValues(people.flatMap((p) => p.content_preferences));
const digitalCounts = countValues(people.map((p) => p.digital_comfort));

const metadata = {
  schema_version: '1.0.0',
  synthetic: true,
  disclaimer: '全部人物均為研究用合成人物，不代表真實個案、區域疾病盛行率或醫療建議。',
  counts: {
    total: people.length,
    regions: regionCounts,
    unique_conditions: conditionCounts.length,
    living_arrangements: Object.fromEntries(livingCounts),
    privacy_states: Object.fromEntries(privacyCounts),
    digital_comfort: Object.fromEntries(digitalCounts),
  },
};

const dataDir = path.join(collectionRoot, 'data');
fs.mkdirSync(dataDir, { recursive: true });

const jsonOutput = path.join(dataDir, '100位合成長者旅程.json');
fs.writeFileSync(jsonOutput, `${JSON.stringify({ metadata, personas: people }, null, 2)}\n`);

const csvQuote = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
const eventText = (event) => `${event.time}｜${event.life}｜${event.trigger}｜${event.privacy_state}｜AI：${event.ai}｜長輩：${event.elder}｜系統：${event.system_action}｜邊界：${event.safety_boundary}`;
const eventPart = (event) => {
  const hour = Number.parseInt(String(event.time).split(':')[0], 10);
  if (hour >= 5 && hour < 10) return 'morning';
  if (hour >= 10 && hour < 16) return 'noon';
  if (hour >= 16 && hour < 21) return 'evening';
  return 'night';
};
const csvHeaders = [
  'id', 'region', 'locality', 'age', 'persona', 'living_arrangement',
  'conditions', 'functional_constraints', 'digital_comfort', 'privacy_concern',
  'content_preferences', 'morning', 'noon', 'evening', 'night', 'primary_value',
];
const csvRows = people.map((person) => {
  const eventsByPart = Object.fromEntries(person.day.map((event) => [eventPart(event), event]));
  return [
    person.id, person.region, person.locality, person.age, person.persona,
    person.living_arrangement, person.conditions.join('、'),
    person.functional_constraints.join('、'), person.digital_comfort,
    person.privacy_concern, person.content_preferences.join('、'),
    ...['morning', 'noon', 'evening', 'night'].map((part) => eventText(eventsByPart[part])),
    person.primary_value,
  ];
});
const csvOutput = path.join(dataDir, '100位合成長者旅程.csv');
fs.writeFileSync(csvOutput, `${csvHeaders.map(csvQuote).join(',')}\n${csvRows.map((row) => row.map(csvQuote).join(',')).join('\n')}\n`);

const md = [];
md.push('# 台灣北中南 100 位合成長者 User Journey');
md.push('');
md.push('> 全部人物均為研究用合成人物，不代表真實個案、區域疾病盛行率或醫療建議。區域差異只用於探索住宅、交通、氣候與照護可近性，不用來推論地域性格。');
md.push('');
md.push('## 資料集概覽');
md.push('');
md.push(`- 總數：${people.length} 位；北部 ${regionCounts.北部}、中部 ${regionCounts.中部}、南部 ${regionCounts.南部}。`);
md.push(`- 疾病／健康狀況標籤：${conditionCounts.length} 種。`);
md.push(`- 數位熟悉度：${digitalCounts.map(([key, value]) => `${key} ${value}`).join('、')}。`);
md.push(`- 隱私狀態事件：${privacyCounts.map(([key, value]) => `${key} ${value}`).join('、')}。`);
md.push('');
md.push('## 研究使用方式');
md.push('');
md.push('- 每位 Persona 有早、午、晚、睡前至少四個時段，台詞用於產品探索與 Demo，不可直接當醫療處置。');
md.push('- 藥物資訊必須由結構化藥單 Tool 提供；模型不可自行改藥、停藥或生成劑量。');
md.push('- 環境節律只在裝置端計算粗特徵；即時對話需本人明確開啟；家屬分享需再次同意。');
md.push('- 紅旗症狀與無回應升級由確定性安全規則控制，不交給模型自由判斷。');
md.push('');
md.push('## 覆蓋摘要');
md.push('');
md.push(`- 常見健康標籤：${conditionCounts.slice(0, 20).map(([key, value]) => `${key}（${value}）`).join('、')}。`);
md.push(`- 居住型態：${livingCounts.map(([key, value]) => `${key}（${value}）`).join('、')}。`);
md.push(`- 內容偏好：${contentCounts.slice(0, 20).map(([key, value]) => `${key}（${value}）`).join('、')}。`);
md.push('');
md.push('## 100 位 Persona');
md.push('');

for (const person of people) {
  md.push(`### ${person.id}｜${person.persona}｜${person.region}・${person.locality}`);
  md.push('');
  md.push(`- **人物**：${person.age} 歲；${person.living_arrangement}；數位熟悉度 ${person.digital_comfort}。`);
  md.push(`- **健康情境**：${person.conditions.join('、')}；限制：${person.functional_constraints.join('、')}。`);
  md.push(`- **隱私顧慮**：${person.privacy_concern}`);
  md.push(`- **內容偏好**：${person.content_preferences.join('、')}。`);
  for (const event of person.day) {
    md.push(`- **${event.time}｜${event.privacy_state}**：${event.life}；觸發：${event.trigger}`);
    md.push(`  - AI：「${event.ai}」`);
    md.push(`  - 長輩：「${event.elder}」`);
    md.push(`  - 系統：${event.system_action}；邊界：${event.safety_boundary}`);
  }
  md.push(`- **核心價值**：${person.primary_value}`);
  md.push('');
}

md.push('## 官方研究基礎');
md.push('');
md.push('- [衛福部 65 歲以上長輩生活情形調查說明](https://www.mohw.gov.tw/cp-7407-85107-1.html)');
md.push('- [衛福部老人狀況調查報告](https://www.mohw.gov.tw/dl-70609-64499d44-6d1f-408e-a449-6af459b7cd17.html)');
md.push('- [食藥署銀髮族安全用藥資料](https://www.fda.gov.tw/TC/PublishOtherEpaperContent.aspx?id=1576&tid=5282)');
md.push('- [國健署長者防跌妙招](https://www.hpa.gov.tw/Pages/EBook.aspx?nodeid=1193)');
md.push('- [衛福部長者健康整合式評估](https://www.mohw.gov.tw/cp-2704-54550-1.html)');

const mdOutput = path.join(collectionRoot, '100位合成長者旅程.md');
fs.writeFileSync(mdOutput, `${md.join('\n')}\n`);

console.log(JSON.stringify({
  json: path.relative(collectionRoot, jsonOutput),
  csv: path.relative(collectionRoot, csvOutput),
  markdown: path.relative(collectionRoot, mdOutput),
  metadata,
  top_conditions: Object.fromEntries(conditionCounts.slice(0, 15)),
}, null, 2));
