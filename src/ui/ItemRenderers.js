import { I18n } from './I18n.js';

/**
 * 항목 하나를 DOM으로 바꾸는 표시 객체들.
 * 두 렌더러는 같은 메서드 render(item, lang, doc)를 가진다(같은 역할, 다른 표현).
 * PortfolioView는 지금 어떤 렌더러인지 몰라도 render만 호출한다.
 *
 * 상속 대신 같은 메서드 이름만 맞추는 방식을 택했다. 두 렌더러가 공유하는
 * 상태가 없고, 공통 도우미 함수는 아래 함수로 충분하기 때문이다.
 */
function el(doc, tag, className, text) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function tagList(doc, item) {
  const ul = el(doc, 'ul', 'tags');
  for (const t of item.tags) {
    const li = el(doc, 'li');
    const btn = el(doc, 'button', 'tag', `#${t}`);
    btn.type = 'button';
    btn.dataset.tag = t; // 클릭하면 PortfolioView가 Controller.toggleTag로 넘긴다
    li.append(btn);
    ul.append(li);
  }
  return ul;
}

function linkList(doc, item) {
  const div = el(doc, 'div', 'links');
  for (const link of item.links) {
    const a = el(doc, 'a', 'link', `${link.label} ↗`);
    a.href = link.url; a.target = '_blank'; a.rel = 'noopener';
    div.append(a);
  }
  return div;
}

function meta(doc, item, lang) {
  const p = el(doc, 'p', 'meta');
  p.append(el(doc, 'span', `badge badge-${item.kind}`, I18n.t(lang, `kind.${item.kind}`)));
  p.append(el(doc, 'span', 'period', item.period.format(I18n.t(lang, 'period.ongoing'))));
  return p;
}

export class CardRenderer {
  get name() { return 'card'; }

  render(item, lang, doc = document) {
    const card = el(doc, 'article', 'card');
    card.dataset.id = item.id;
    card.append(meta(doc, item, lang));
    card.append(el(doc, 'h3', 'title', item.title.in(lang)));
    const summary = item.summary.in(lang);
    if (summary) card.append(el(doc, 'p', 'summary', summary));
    const dl = el(doc, 'dl', 'details');
    for (const d of item.details(lang)) {
      dl.append(el(doc, 'dt', '', I18n.t(lang, `detail.${d.key}`)), el(doc, 'dd', '', d.value));
    }
    if (dl.childElementCount) card.append(dl);
    card.append(tagList(doc, item));
    if (item.links.length) card.append(linkList(doc, item));
    return card;
  }
}

export class ListRenderer {
  get name() { return 'list'; }

  render(item, lang, doc = document) {
    const row = el(doc, 'article', 'row');
    row.dataset.id = item.id;
    row.append(el(doc, 'span', 'row-period', item.period.format(I18n.t(lang, 'period.ongoing'))));
    const body = el(doc, 'div', 'row-body');
    const h = el(doc, 'h3', 'title', item.title.in(lang));
    h.prepend(el(doc, 'span', `badge badge-${item.kind}`, I18n.t(lang, `kind.${item.kind}`)));
    body.append(h);
    const summary = item.summary.in(lang);
    if (summary) body.append(el(doc, 'p', 'summary', summary));
    body.append(tagList(doc, item));
    row.append(body);
    if (item.links.length) row.append(linkList(doc, item));
    return row;
  }
}
