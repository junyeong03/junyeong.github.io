import { Project } from './Project.js';
import { Activity } from './Activity.js';
import { ValidationError } from './ValidationError.js';

/**
 * JSON 한 건을 알맞은 항목 객체로 바꾼다.
 * 새 종류(예: Award)를 추가할 때는 클래스를 만들고 register만 호출하면 되며,
 * 목록·검색·표시 코드는 고칠 필요가 없다.
 */
export class ItemFactory {
  #constructors = new Map();

  register(kind, ItemClass) {
    this.#constructors.set(kind, ItemClass);
    return this;
  }

  get kinds() {
    return [...this.#constructors.keys()];
  }

  create(data) {
    const ItemClass = this.#constructors.get(data?.kind);
    if (!ItemClass) {
      throw new ValidationError('kind', `알 수 없는 종류입니다: "${data?.kind ?? ''}"`);
    }
    return new ItemClass(data);
  }

  static withDefaults() {
    return new ItemFactory().register('project', Project).register('activity', Activity);
  }
}
