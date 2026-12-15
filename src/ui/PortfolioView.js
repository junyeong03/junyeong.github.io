import { I18n } from './I18n.js';

/**
 * 결과 목록과 필터 UI를 그리는 객체.
 *
 * 책임: 받은 상태(state)를 화면에 반영하고, 사용자 입력을 Controller에 전달.
 * 무엇을 보여 줄지는 판단하지 않는다(그건 Query와 Controller의 몫).
 */
export class PortfolioView {
  #root; #renderers; #renderer; #controller = null; #lastState = null;

  constructor(root, renderers) {
    this.#root = root;
    this.#renderers = new Map(renderers.map((r) => [r.name, r]));
    this.#renderer = renderers[0];
  }

  get rendererName() { return this.#renderer.name; }

  /** 표시 방식 바꾸기. 등록되지 않은 방식이면 거부하고 현재 방식을 유지한다. */
  useRenderer(name) {
    const next = this.#renderers.get(name);
    if (!next) return false;
    this.#renderer = next;
    if (this.#lastState) this.render(this.#lastState);
    return true;
  }

  bind(controller) {
    this.#controller = controller;
    const $ = (sel) => this.#root.querySelector(sel);
    let timer;
    $('[data-role=search]').addEventListener('input', (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => controller.search(e.target.value), 120);
    });
    $('[data-role=sort]').addEventListener('change', (e) => controller.sortBy(e.target.value));
    $('[data-role=clear]').addEventListener('click', () => controller.clearFilters());
    this.#root.querySelectorAll('[data-kind]').forEach((b) =>
      b.addEventListener('click', () => controller.filterKind(b.dataset.kind)));
    this.#root.querySelectorAll('[data-view]').forEach((b) =>
      b.addEventListener('click', () => this.useRenderer(b.dataset.view)));
    // 카드 안의 태그와 태그 바의 태그 모두 이벤트 위임으로 처리
    this.#root.addEventListener('click', (e) => {
      const tag = e.target.closest('[data-tag]');
      if (tag) controller.toggleTag(tag.dataset.tag);
    });
  }

  render(state) {
    this.#lastState = state;
    const { lang, query, results, total, tags } = state;
    const doc = this.#root.ownerDocument;
    const $ = (sel) => this.#root.querySelector(sel);

    // 입력창은 Controller의 상태와 맞춘다 (조건 해제 시 비워짐)
    const search = $('[data-role=search]');
    if (search.value.trim() !== query.keyword) search.value = query.keyword;
    $('[data-role=sort]').value = query.sort;
    this.#root.querySelectorAll('[data-kind]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.kind === query.kind)));
    this.#root.querySelectorAll('[data-view]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.view === this.#renderer.name)));

    const tagBar = $('[data-role=tagbar]');
    tagBar.replaceChildren(...tags.map((t) => {
      const b = doc.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.dataset.tag = t; b.textContent = `#${t}`;
      b.setAttribute('aria-pressed', String(query.tags.includes(t)));
      return b;
    }));

    $('[data-role=count]').textContent = I18n.t(lang, 'work.count', results.length, total);
    $('[data-role=clear]').hidden = query.isEmpty;

    const list = $('[data-role=results]');
    list.className = `results results-${this.#renderer.name}`;
    list.replaceChildren(...results.map((item) => this.#renderer.render(item, lang, doc)));
    $('[data-role=empty]').hidden = results.length > 0;
    $('[data-role=error]').hidden = true;
  }

  showError(message) {
    const box = this.#root.querySelector('[data-role=error]');
    box.textContent = message;
    box.hidden = false;
  }
}
