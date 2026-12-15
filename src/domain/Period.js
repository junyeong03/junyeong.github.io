import { ValidationError } from './ValidationError.js';

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

/**
 * 기간(값 객체). "YYYY-MM" 형식의 시작·종료 월을 가지며,
 * 생성 시점에 규칙을 검사하고 이후에는 바뀌지 않는다.
 *
 * 규칙
 *  - 시작 월은 필수, 형식은 YYYY-MM
 *  - 종료 월은 없으면 "진행 중"
 *  - 종료 월은 시작 월보다 빠를 수 없다
 */
export class Period {
  #start;
  #end;

  constructor(start, end = null) {
    if (!start || !MONTH.test(start)) {
      throw new ValidationError('period.start', `시작 월은 YYYY-MM 형식이어야 합니다: "${start ?? ''}"`);
    }
    if (end !== null && end !== undefined && end !== '') {
      if (!MONTH.test(end)) {
        throw new ValidationError('period.end', `종료 월은 YYYY-MM 형식이어야 합니다: "${end}"`);
      }
      if (end < start) {
        throw new ValidationError('period.end', `종료 월(${end})이 시작 월(${start})보다 빠릅니다`);
      }
    } else {
      end = null;
    }
    this.#start = start;
    this.#end = end;
    Object.freeze(this);
  }

  get start() { return this.#start; }
  get end() { return this.#end; }
  get isOngoing() { return this.#end === null; }
  get startYear() { return Number(this.#start.slice(0, 4)); }

  /** 정렬용 비교: 최근에 시작한 기간이 앞에 오도록 할 때 b.compareTo(a)를 쓴다. */
  compareTo(other) {
    return this.#start.localeCompare(other.start);
  }

  /** 화면에 보여 줄 문자열. 언어별 "진행 중" 표기는 호출하는 쪽이 넘긴다. */
  format(ongoingLabel = '진행 중') {
    const fmt = (m) => m.replace('-', '.');
    if (this.isOngoing) return `${fmt(this.#start)} – ${ongoingLabel}`;
    if (this.#start === this.#end) return fmt(this.#start);
    return `${fmt(this.#start)} – ${fmt(this.#end)}`;
  }
}
