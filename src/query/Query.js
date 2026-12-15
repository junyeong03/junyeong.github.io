import { ValidationError } from '../domain/ValidationError.js';
import { SortOrder } from './SortOrder.js';

const KINDS = ['all', 'project', 'activity'];

/**
 * 검색·필터·정렬 조건 (불변 객체).
 *
 * 조건을 바꾸는 메서드(withKeyword, toggleTag ...)는 자기 자신을 고치지 않고
 * 새 Query를 돌려준다. 잘못된 요청이면 예외를 던지므로, 호출한 쪽이 가진
 * 기존 Query는 그대로 유효한 상태로 남는다.
 *
 * 규칙
 *  - 정렬은 SortOrder에 있는 값만
 *  - 종류는 all / project / activity 만
 *  - 태그는 여러 개 선택 가능하며, 선택한 태그를 "모두" 가진 항목만 통과(AND)
 *  - 검색어는 앞뒤 공백 제거, 50자 이하
 */
export class Query {
  #keyword; #tags; #kind; #sort;

  constructor({ keyword = '', tags = [], kind = 'all', sort = 'newest' } = {}) {
    const k = String(keyword).trim();
    if (k.length > 50) throw new ValidationError('keyword', '검색어는 50자 이하여야 합니다');
    if (!KINDS.includes(kind)) throw new ValidationError('kind', `지원하지 않는 종류입니다: "${kind}"`);
    if (!Object.hasOwn(SortOrder, sort)) throw new ValidationError('sort', `지원하지 않는 정렬입니다: "${sort}"`);
    this.#keyword = k;
    this.#tags = Object.freeze([...new Set(tags.map((t) => String(t).toLowerCase()))]);
    this.#kind = kind;
    this.#sort = sort;
    Object.freeze(this);
  }

  get keyword() { return this.#keyword; }
  get tags() { return this.#tags; }
  get kind() { return this.#kind; }
  get sort() { return this.#sort; }

  /** 걸러 내는 조건이 하나도 없는가 (정렬은 걸러 내지 않으므로 제외) */
  get isEmpty() {
    return !this.#keyword && this.#tags.length === 0 && this.#kind === 'all';
  }

  #with(change) {
    return new Query({ keyword: this.#keyword, tags: this.#tags, kind: this.#kind, sort: this.#sort, ...change });
  }

  withKeyword(keyword) { return this.#with({ keyword }); }
  withKind(kind) { return this.#with({ kind }); }
  withSort(sort) { return this.#with({ sort }); }

  toggleTag(tag) {
    const t = String(tag).toLowerCase();
    const tags = this.#tags.includes(t) ? this.#tags.filter((x) => x !== t) : [...this.#tags, t];
    return this.#with({ tags });
  }

  /** 걸러 내는 조건을 모두 해제(정렬 방식은 유지) */
  cleared() { return new Query({ sort: this.#sort }); }

  /** 항목 하나가 조건에 맞는지: 판단은 항목 객체에 묻는다 */
  accepts(item) {
    if (this.#kind !== 'all' && item.kind !== this.#kind) return false;
    if (!this.#tags.every((t) => item.hasTag(t))) return false;
    return item.matchesKeyword(this.#keyword);
  }

  /** 새 배열을 만들어 돌려준다. 넘겨받은 배열은 건드리지 않는다. */
  apply(items) {
    return items.filter((it) => this.accepts(it)).sort(SortOrder[this.#sort].compare);
  }
}
