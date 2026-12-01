const MEMBERSHIP_CATEGORY_LABELS: Record<string, string> = {
  professional: 'Hospitality Professional',
  entrepreneur: 'Hospitality Entrepreneur / Business Owner',
  corporate: 'Corporate / Institutional Member',
  associate: 'Associate Member',
  student: 'Student Membership',
};

/** Convert the stable API category code into the label shown to OHPEA staff. */
export function membershipCategoryLabel(value: unknown): string {
  if (typeof value !== 'string') return '';
  const normalized = value.trim();
  return MEMBERSHIP_CATEGORY_LABELS[normalized.toLowerCase()] || normalized;
}
