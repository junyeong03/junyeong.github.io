import { I18n } from './I18n.js';

/**
 * 펼치고 접을 수 있는 섹션 하나.
 * 각 객체가 자신의 펼침 상태만 갖고 자신의 버튼·본문만 갱신하므로,
 * 한 섹션을 조작해도 다른 섹션은 영향을 받지 않는다.
 *
 * 새 섹션을 추가할 때 HTML에 필요한 것:
 *   <section data-collapsible id="...">
 *     <button data-role="toggle">…</button>
 *     <div data-role="body">…</div>
 *   </section>
 */
export class CollapsibleSection {
  #el; #button; #body; #expanded; #lang = 'ko';

  constructor(el, { expanded = true } = {}) {
    this.#el = el;
    this.#button = el.querySelector(':scope [data-role=toggle]');
    this.#body = el.querySelector(':scope > [data-role=body]');
    if (!this.#button || !this.#body) throw new Error(`섹션 구조가 올바르지 않습니다: #${el.id}`);
    this.#body.id ||= `${el.id}-body`;
    this.#button.setAttribute('aria-controls', this.#body.id);
    this.#expanded = expanded;
    this.#button.addEventListener('click', () => this.toggle());
    this.#update();
  }

  get id() { return this.#el.id; }
  get expanded() { return this.#expanded; }

  toggle() { this.#expanded = !this.#expanded; this.#update(); }
  expand() { this.#expanded = true; this.#update(); }
  collapse() { this.#expanded = false; this.#update(); }

  setLanguage(lang) { this.#lang = lang; this.#update(); }

  #update() {
    this.#body.hidden = !this.#expanded;
    this.#el.classList.toggle('is-collapsed', !this.#expanded);
    this.#button.setAttribute('aria-expanded', String(this.#expanded));
    this.#button.title = I18n.t(this.#lang, this.#expanded ? 'section.collapse' : 'section.expand');
  }

  /** 페이지 안의 모든 [data-collapsible]을 각각 독립된 객체로 만든다 */
  static attachAll(root) {
    return [...root.querySelectorAll('[data-collapsible]')].map((el) => new CollapsibleSection(el));
  }
}
