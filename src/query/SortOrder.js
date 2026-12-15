/**
 * 정렬 방식들. 모두 같은 형태({ key, compare(a, b) })를 가지므로
 * Query는 어떤 정렬인지 몰라도 compare만 호출하면 된다(전략 객체).
 */
export const SortOrder = Object.freeze({
  newest: Object.freeze({
    key: 'newest',
    compare: (a, b) => b.period.compareTo(a.period) || a.id.localeCompare(b.id),
  }),
  oldest: Object.freeze({
    key: 'oldest',
    compare: (a, b) => a.period.compareTo(b.period) || a.id.localeCompare(b.id),
  }),
  title: Object.freeze({
    key: 'title',
    compare: (a, b) => a.title.in('ko').localeCompare(b.title.in('ko'), 'ko') || a.id.localeCompare(b.id),
  }),
});
