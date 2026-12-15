/**
 * 화면 고정 문구의 언어별 표현. 콘텐츠(항목) 번역은 LocalizedText가,
 * 화면 문구 번역은 이 객체가 맡는다.
 */
const MESSAGES = {
  ko: {
    'nav.about': '소개', 'nav.work': '프로젝트·활동', 'nav.skills': '기술', 'nav.contact': '연락처',
    'hero.greeting': '안녕하세요, 안준영입니다.',
    'hero.tagline': '자연어 처리와 데이터 과학에 관심이 있는 한국외국어대학교 학생입니다. 문제를 작게 나누고, 읽기 쉬운 코드로 풀어내는 것을 좋아합니다.',
    'hero.cta': '작업 보기',
    'about.title': '소개',
    'about.body': '수업과 팀 프로젝트에서 Flutter 앱 화면, 웹 페이지, 데이터 수집 도구를 만들어 왔습니다. Git 브랜치 기반 협업과 AI 코딩 도구를 함께 활용하는 방식에 익숙하며, 지금은 객체지향 설계로 코드를 확장하기 쉽게 만드는 방법을 공부하고 있습니다.',
    'about.interests': '관심 분야',
    'skills.title': '기술',
    'work.title': '프로젝트·활동',
    'work.search': '제목, 기술, 태그로 검색',
    'work.kind.all': '전체', 'work.kind.project': '프로젝트', 'work.kind.activity': '활동',
    'work.sort.newest': '최신순', 'work.sort.oldest': '오래된순', 'work.sort.title': '제목순',
    'work.view.card': '카드', 'work.view.list': '목록',
    'work.clear': '조건 해제',
    'work.count': (n, total) => `${total}개 중 ${n}개`,
    'work.empty': '조건에 맞는 항목이 없습니다. 조건을 해제해 보세요.',
    'detail.role': '역할', 'detail.stack': '기술', 'detail.organization': '소속',
    'kind.project': '프로젝트', 'kind.activity': '활동',
    'period.ongoing': '진행 중',
    'section.collapse': '접기', 'section.expand': '펼치기',
    'contact.title': '연락처',
    'contact.body': '프로젝트나 스터디 제안은 GitHub로 편하게 연락 주세요.',
    'footer.made': '이 페이지는 객체지향 JavaScript로 만들었습니다.',
    'theme.toggle': '테마 전환',
  },
  en: {
    'nav.about': 'About', 'nav.work': 'Work', 'nav.skills': 'Skills', 'nav.contact': 'Contact',
    'hero.greeting': "Hi, I'm Junyeong Ahn.",
    'hero.tagline': 'A student at Hankuk University of Foreign Studies interested in NLP and data science. I like breaking problems into small pieces and solving them with readable code.',
    'hero.cta': 'See my work',
    'about.title': 'About',
    'about.body': 'Through coursework and team projects I have built Flutter app screens, web pages and data-collection tools. I am used to branch-based Git collaboration alongside AI coding tools, and I am currently studying how object-oriented design keeps code easy to extend.',
    'about.interests': 'Interests',
    'skills.title': 'Skills',
    'work.title': 'Projects & Activities',
    'work.search': 'Search by title, tech or tag',
    'work.kind.all': 'All', 'work.kind.project': 'Projects', 'work.kind.activity': 'Activities',
    'work.sort.newest': 'Newest', 'work.sort.oldest': 'Oldest', 'work.sort.title': 'Title',
    'work.view.card': 'Cards', 'work.view.list': 'List',
    'work.clear': 'Clear filters',
    'work.count': (n, total) => `${n} of ${total}`,
    'work.empty': 'Nothing matches these filters. Try clearing them.',
    'detail.role': 'Role', 'detail.stack': 'Stack', 'detail.organization': 'Organization',
    'kind.project': 'Project', 'kind.activity': 'Activity',
    'period.ongoing': 'Present',
    'section.collapse': 'Collapse', 'section.expand': 'Expand',
    'contact.title': 'Contact',
    'contact.body': 'For projects or study groups, feel free to reach out on GitHub.',
    'footer.made': 'This page is built with object-oriented JavaScript.',
    'theme.toggle': 'Toggle theme',
  },
};

export class I18n {
  static languages = Object.keys(MESSAGES);

  static t(lang, key, ...args) {
    const value = MESSAGES[lang]?.[key] ?? MESSAGES.ko[key] ?? key;
    return typeof value === 'function' ? value(...args) : value;
  }

  /** data-i18n / data-i18n-placeholder 속성이 붙은 고정 문구를 한 번에 바꾼다 */
  static applyTo(root, lang) {
    root.documentElement?.setAttribute('lang', lang);
    root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = I18n.t(lang, el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = I18n.t(lang, el.dataset.i18nPlaceholder); });
    root.querySelectorAll('[data-i18n-label]').forEach((el) => { el.setAttribute('aria-label', I18n.t(lang, el.dataset.i18nLabel)); });
  }
}
