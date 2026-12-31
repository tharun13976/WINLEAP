export function filterEntries(groups, industries, active, query) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const labels = new Map(industries.map(({ id, label }) => [id, label]));

  return groups.map((group) => ({
    ...group,
    entries: group.entries.filter((entry) => {
      if (active !== 'all' && !entry.industries.includes(active)) return false;
      if (!terms.length) return true;
      const text = [entry.title, entry.description, entry.format, entry.date, ...entry.industries.map((id) => labels.get(id))].join(' ').toLowerCase();
      return terms.every((term) => text.includes(term));
    }),
  }));
}
