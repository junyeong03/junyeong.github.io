import { PortfolioItem } from './PortfolioItem.js';
import { LocalizedText } from './LocalizedText.js';

/** 활동(수업·동아리·스터디 등): 공통 정보 + 소속 기관(필수) */
export class Activity extends PortfolioItem {
  constructor(data) {
    super(data);
    this.organization = new LocalizedText('organization', data.organization);
    Object.freeze(this);
  }

  get kind() { return 'activity'; }

  details(lang) {
    return [{ key: 'organization', value: this.organization.in(lang) }];
  }
}
