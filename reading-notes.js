'use strict';

const readingLanguageKey = 'polyphony-sociology-language';
const readingLanguageButtons = document.querySelectorAll('[data-reading-lang]');

function setReadingLanguage(language) {
  const japanese = language === 'ja';
  document.documentElement.lang = japanese ? 'ja' : 'zh-CN';
  document.title = japanese ? '読書ノート · 复调' : '读书笔记 · 复调';
  readingLanguageButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.readingLang === language));
  });
  try { localStorage.setItem(readingLanguageKey, language); } catch {}
}

let savedReadingLanguage = 'zh';
try {
  if (localStorage.getItem(readingLanguageKey) === 'ja') savedReadingLanguage = 'ja';
} catch {}
setReadingLanguage(savedReadingLanguage);
readingLanguageButtons.forEach(button => {
  button.addEventListener('click', () => setReadingLanguage(button.dataset.readingLang));
});
document.body.classList.add('rn-interactive');
