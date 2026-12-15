import { PortfolioItem } from './PortfolioItem.js';
import { LocalizedText } from './LocalizedText.js';
import { ValidationError } from './ValidationError.js';

/** 프로젝트: 공통 정보 + 내 역할, 사용 기술 */
export class Project extends PortfolioItem {
  constructor(data) {
    super(data);
    this.role = new LocalizedText('role', data.role, { required: false });
    if (!Array.isArray(data.stack ?? [])) throw new ValidationError('stack', '기술 스택은 배열이어야 합니다');
    this.stack = Object.freeze([...(data.stack ?? [])].map(String));
    Object.freeze(this);
  }

  get kind() { return 'project'; }

  details(lang) {
    const out = [];
    const role = this.role.in(lang);
    if (role) out.push({ key: 'role', value: role });
    if (this.stack.length) out.push({ key: 'stack', value: this.stack.join(' · ') });
    return out;
  }
}
