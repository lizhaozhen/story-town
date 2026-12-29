/** Remembers the language on this device and applies it to the page. */
import { getLang, setLang, t, type Lang } from '../core/i18n';

const KEY = 'story-town:lang';

function apply(lang: Lang) {
  setLang(lang);
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  document.title = t('故事小镇 · 三只小猪', 'Story Town · The Three Little Pigs');
}

/** Chinese unless English was chosen before. */
export function loadLanguage() {
  let saved: string | null = null;
  try { saved = localStorage.getItem(KEY); } catch { /* storage blocked */ }
  apply(saved === 'en' ? 'en' : 'zh');
}

export function switchLanguage() {
  apply(getLang() === 'en' ? 'zh' : 'en');
  try { localStorage.setItem(KEY, getLang()); } catch { /* not remembered */ }
}

/** Written in the other language, so it can be found by somebody who reads only that one. */
export const otherLanguage = () => t('English', '中文');
