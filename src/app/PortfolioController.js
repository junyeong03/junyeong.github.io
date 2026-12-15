import { Query } from '../query/Query.js';
import { ValidationError } from '../domain/ValidationError.js';

/**
 * 사용자 요청을 받아 객체들을 협력시키는 조정자.
 *
 *   사용자 입력 → Controller.search('flutter')
 *      → Query.withKeyword()  : 새 조건 만들기 (잘못되면 예외)
 *      → Query.apply(Portfolio.items()) : 결과 계산 (원본은 그대로)
 *      → view.render(state)  : 화면 그리기
 *
 * Controller는 DOM을 직접 다루지 않는다. view는 render(state)와
 * showError(message)만 가지면 되므로, 테스트에서는 가짜 view를 넣을 수 있다.
 */
export class PortfolioController {
  #portfolio; #view; #query; #lang;

  constructor(portfolio, view, { lang = 'ko' } = {}) {
    this.#portfolio = portfolio;
    this.#view = view;
    this.#query = new Query();
    this.#lang = lang;
  }

  get query() { return this.#query; }
  get lang() { return this.#lang; }

  start() { this.#refresh(); }

  search(keyword) { this.#update(() => this.#query.withKeyword(keyword)); }
  toggleTag(tag) { this.#update(() => this.#query.toggleTag(tag)); }
  filterKind(kind) { this.#update(() => this.#query.withKind(kind)); }
  sortBy(order) { this.#update(() => this.#query.withSort(order)); }
  clearFilters() { this.#update(() => this.#query.cleared()); }

  setLanguage(lang) {
    if (!['ko', 'en'].includes(lang)) {
      this.#view.showError(`지원하지 않는 언어입니다: ${lang}`);
      return false;
    }
    this.#lang = lang;
    this.#refresh();
    return true;
  }

  /** 새 조건 만들기에 성공했을 때만 상태를 바꾼다. 실패하면 이전 조건 유지. */
  #update(makeNext) {
    try {
      this.#query = makeNext();
    } catch (e) {
      if (!(e instanceof ValidationError)) throw e;
      this.#view.showError(e.message);
      return false;
    }
    this.#refresh();
    return true;
  }

  #refresh() {
    const all = this.#portfolio.items();
    this.#view.render({
      lang: this.#lang,
      query: this.#query,
      results: this.#query.apply(all),
      total: all.length,
      tags: this.#portfolio.allTags(),
    });
  }
}
