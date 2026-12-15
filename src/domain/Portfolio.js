import { PortfolioItem } from './PortfolioItem.js';
import { ValidationError } from './ValidationError.js';

/**
 * 원본 항목 목록을 관리하는 객체.
 *
 * 책임
 *  - 유효한 항목만 받아들인다 (PortfolioItem이 아니거나 id가 중복이면 거부)
 *  - 원본 목록을 외부에 그대로 내주지 않는다 (항상 복사본 반환)
 *  - 전체 태그 목록처럼 "목록 전체에 대한 정보"를 계산한다
 *
 * 검색·정렬은 Query가 맡는다. Portfolio는 원본을 지키는 일만 한다.
 */
export class Portfolio {
  #items = [];

  add(item) {
    if (!(item instanceof PortfolioItem)) {
      throw new TypeError('PortfolioItem만 추가할 수 있습니다');
    }
    if (this.#items.some((it) => it.id === item.id)) {
      throw new ValidationError('id', `이미 있는 id입니다: "${item.id}"`);
    }
    this.#items.push(item);
    return this;
  }

  get size() { return this.#items.length; }

  items() { return [...this.#items]; }

  findById(id) { return this.#items.find((it) => it.id === id) ?? null; }

  /** 모든 항목의 태그를 중복 없이, 많이 쓰인 순서대로 */
  allTags() {
    const count = new Map();
    for (const item of this.#items) for (const t of item.tags) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([tag]) => tag);
  }

  /**
   * JSON 배열로부터 Portfolio를 만든다. 잘못된 항목 하나 때문에 페이지 전체가
   * 깨지지 않도록, 문제 있는 항목은 건너뛰고 errors에 이유를 모아 돌려준다.
   */
  static fromData(rawItems, factory) {
    const portfolio = new Portfolio();
    const errors = [];
    (rawItems ?? []).forEach((raw, index) => {
      try {
        portfolio.add(factory.create(raw));
      } catch (e) {
        errors.push({ index, id: raw?.id ?? null, message: e.message });
      }
    });
    return { portfolio, errors };
  }
}
