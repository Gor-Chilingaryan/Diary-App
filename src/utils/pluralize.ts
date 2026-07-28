export function pluralizeEntries(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return 'запись';
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return 'записи';
  return 'записей';
}

export function pluralizeGoals(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return 'активная цель';
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return 'активные цели';
  return 'активных целей';
}
