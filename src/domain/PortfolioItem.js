import { ValidationError } from './ValidationError.js';
import { Period } from './Period.js';
import { LocalizedText } from './LocalizedText.js';

const ID = /^[a-z0-9][a-z0-9-]*$/;

/**
 * 포트폴리오에 들어가는 항목 하나(프로젝트·활동 등의 공통 부분).
 *
 * 책임
 *  - 자신의 정보(id, 제목, 요약, 기간, 태그, 링크)를 보관한다
 *  - 생성 시 규칙을 검사하고, 유효하지 않으면 객체를 만들지 않는다
 *  - "이 검색어/태그에 해당하는가?"를 스스로 판단한다
 *
 * 생성 후에는 수정할 수 없다(Object.freeze). 그래서 검색·정렬 중에
 * 원본이 바뀌는 일이 생기지 않는다.
 */
export class PortfolioItem {
  constructor({ id, title, summary, period, tags = [], links = [] }) {
    if (new.target === PortfolioItem) {
      throw new TypeError('PortfolioItem은 직접 만들 수 없습니다. Project나 Activity를 사용하세요.');
    }
    if (typeof id !== 'string' || !ID.test(id)) {
      throw new ValidationError('id', `id는 영문 소문자·숫자·하이픈만 쓸 수 있습니다: "${id ?? ''}"`);
    }
    this.id = id;
    this.title = new LocalizedText('title', title);
    this.summary = new LocalizedText('summary', summary, { required: false });
    this.period = period instanceof Period ? period : new Period(period?.start, period?.end);
    this.tags = Object.freeze(PortfolioItem.#normalizeTags(tags));
    this.links = Object.freeze(PortfolioItem.#validateLinks(links));
  }

  /** 하위 클래스가 정하는 종류 이름 (project / activity ...) */
  get kind() {
    throw new Error('하위 클래스에서 kind를 정의해야 합니다');
  }

  /** 하위 클래스가 덧붙이는 정보(역할, 소속 등). 표시 객체는 이 목록만 보고 그린다. */
  details(_lang) {
    return [];
  }

  hasTag(tag) {
    return this.tags.includes(String(tag).toLowerCase());
  }

  /** 검색어가 제목·요약·태그·세부 정보 중 하나에 포함되면 true. 빈 검색어는 모두 해당. */
  matchesKeyword(keyword) {
    const k = String(keyword ?? '').trim().toLowerCase();
    if (!k) return true;
    const haystack = [
      this.title.searchableText(),
      this.summary.searchableText(),
      this.tags.join(' '),
      ...this.details('ko').map((d) => d.value.toLowerCase()),
      ...this.details('en').map((d) => d.value.toLowerCase()),
    ].join(' ');
    return haystack.includes(k);
  }

  static #normalizeTags(tags) {
    if (!Array.isArray(tags)) throw new ValidationError('tags', '태그는 배열이어야 합니다');
    const result = [];
    for (const raw of tags) {
      const tag = String(raw ?? '').trim().toLowerCase();
      if (!tag) throw new ValidationError('tags', '빈 태그는 쓸 수 없습니다');
      if (!result.includes(tag)) result.push(tag); // 중복 제거
    }
    return result;
  }

  static #validateLinks(links) {
    return (links ?? []).map((link, i) => {
      const url = String(link?.url ?? '');
      if (!/^https?:\/\//.test(url)) {
        throw new ValidationError(`links[${i}]`, `링크는 http(s)로 시작해야 합니다: "${url}"`);
      }
      return Object.freeze({ label: String(link.label ?? 'Link'), url });
    });
  }
}
