import { ItemFactory } from './domain/ItemFactory.js';
import { Portfolio } from './domain/Portfolio.js';
import { PortfolioController } from './app/PortfolioController.js';
import { PortfolioView } from './ui/PortfolioView.js';
import { CardRenderer, ListRenderer } from './ui/ItemRenderers.js';
import { CollapsibleSection } from './ui/CollapsibleSection.js';
import { Preferences } from './ui/Preferences.js';
import { I18n } from './ui/I18n.js';

/** 객체들을 만들고 연결하는 곳. 동작 규칙은 각 객체 안에 있다. */
async function boot() {
  const raw = await fetch('data/portfolio.json').then((r) => r.json());
  const { portfolio, errors } = Portfolio.fromData(raw.items, ItemFactory.withDefaults());
  if (errors.length) console.warn('잘못된 항목을 건너뛰었습니다:', errors);

  const prefs = new Preferences(window.localStorage);
  const view = new PortfolioView(document.querySelector('#work'), [new CardRenderer(), new ListRenderer()]);
  const controller = new PortfolioController(portfolio, view, { lang: prefs.get('lang') });
  view.bind(controller);

  const sections = CollapsibleSection.attachAll(document);

  const applyLanguage = (lang) => {
    I18n.applyTo(document, lang);
    sections.forEach((s) => s.setLanguage(lang));
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  };
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
    if (controller.setLanguage(b.dataset.lang)) { prefs.set('lang', b.dataset.lang); applyLanguage(b.dataset.lang); }
  }));

  const applyTheme = (theme) => { document.documentElement.dataset.theme = theme; };
  applyTheme(prefs.get('theme'));
  document.querySelector('[data-role=theme]').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    if (prefs.set('theme', next)) applyTheme(next);
  });

  applyLanguage(controller.lang);
  controller.start();
  document.getElementById('year').textContent = new Date().getFullYear();

  // 브라우저 콘솔에서 동작을 확인할 수 있도록 노출 (docs/TESTING.md 참고)
  window.portfolioApp = { portfolio, controller, view, sections, errors };
}

boot().catch((e) => {
  console.error(e);
  document.querySelector('[data-role=error]').hidden = false;
  document.querySelector('[data-role=error]').textContent = '포트폴리오 데이터를 불러오지 못했습니다.';
});
