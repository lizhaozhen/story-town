/** Suggest a password a child can read, remember and type: two short words and four digits. */
import { getLang, t } from '../core/i18n';

const WORDS: [string, string][] = [
  ['mao', '猫'], ['gou', '狗'], ['niao', '鸟'], ['yu', '鱼'], ['ma', '马'], ['niu', '牛'], ['yang', '羊'], ['tu', '兔'],
  ['xiong', '熊'], ['hu', '虎'], ['ya', '鸭'], ['ji', '鸡'], ['hua', '花'], ['cao', '草'], ['shu', '树'], ['ye', '叶'],
  ['yun', '云'], ['yu', '雨'], ['xue', '雪'], ['feng', '风'], ['shan', '山'], ['he', '河'], ['hai', '海'], ['xing', '星'],
  ['yue', '月'], ['deng', '灯'], ['che', '车'], ['chuan', '船'], ['gua', '瓜'], ['tao', '桃'], ['li', '梨'], ['bing', '饼'],
];
const ENGLISH = ['cat', 'dog', 'bird', 'fish', 'horse', 'cow', 'sheep', 'bunny', 'bear', 'tiger', 'duck', 'frog', 'rose', 'leaf', 'tree', 'moon',
  'star', 'cloud', 'rain', 'snow', 'wind', 'hill', 'river', 'sea', 'lamp', 'boat', 'bike', 'apple', 'plum', 'pear', 'cake', 'drum'].map((w): [string, string] => [w, w]);
export const MIN_PASSWORD = 8;

const random = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n;

export function suggestPassword(): { password: string; meaning: string } {
  const words = getLang() === 'en' ? ENGLISH : WORDS;
  const a = words[random(words.length)];
  let b = a;
  while (b[0] === a[0]) b = words[random(words.length)];
  const digits = String(random(10_000)).padStart(4, '0');
  return { password: `${a[0]}-${b[0]}-${digits}`, meaning: [a[1], b[1], [...digits].join(' ')].join(t('，', ', ')) };
}
