import { ValidationError } from './ValidationError.js';

/**
 * 한 콘텐츠의 언어별 표현(값 객체).
 * 의미는 하나이고 표현만 언어별로 다르다는 것을 나타낸다.
 * 한국어(ko)는 필수이며, 없는 언어를 요청하면 한국어로 대체한다.
 */
export class LocalizedText {
  #values;

  constructor(field, value, { required = true } = {}) {
    const values = typeof value === 'string' ? { ko: value } : { ...(value ?? {}) };
    for (const key of Object.keys(values)) {
      values[key] = String(values[key] ?? '').trim();
      if (!values[key]) delete values[key];
    }
    if (required && !values.ko) {
      throw new ValidationError(field, '한국어 값은 비어 있을 수 없습니다');
    }
    this.#values = Object.freeze(values);
    Object.freeze(this);
  }

  in(lang) {
    return this.#values[lang] ?? this.#values.ko ?? '';
  }

  /** 검색용: 모든 언어 표현을 소문자로 합친 문자열 */
  searchableText() {
    return Object.values(this.#values).join(' ').toLowerCase();
  }
}
