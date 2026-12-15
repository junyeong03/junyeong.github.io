/**
 * 사용자 설정(테마·언어)을 저장소에 보관하는 객체.
 * 허용된 값만 저장하며, 잘못된 값은 거부하고 기존 값을 유지한다.
 * 저장소는 주입받는다(브라우저: localStorage, 테스트: 메모리 객체).
 */
export class Preferences {
  static #allowed = { theme: ['light', 'dark'], lang: ['ko', 'en'] };
  #storage;

  constructor(storage, defaults = { theme: 'light', lang: 'ko' }) {
    this.#storage = storage;
    this.defaults = defaults;
  }

  get(key) {
    let value = null;
    try { value = this.#storage?.getItem(`pref.${key}`); } catch { /* 저장소 사용 불가 */ }
    return Preferences.#allowed[key]?.includes(value) ? value : this.defaults[key];
  }

  set(key, value) {
    if (!Preferences.#allowed[key]?.includes(value)) return false;
    try { this.#storage?.setItem(`pref.${key}`, value); } catch { /* 무시 */ }
    return true;
  }
}
