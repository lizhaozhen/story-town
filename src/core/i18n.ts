/** Chinese and English side by side: `t('中文', 'English')` returns the one that is switched on. */
export type Lang = 'zh' | 'en';
export interface Both<T> { zh: T; en: T }

let lang: Lang = 'zh';
export const getLang = () => lang;
export const setLang = (l: Lang) => { lang = l; };

export const t = (zh: string, en: string): string => (lang === 'en' ? en : zh);
export const tr = <T>(both: Both<T>): T => both[lang];
