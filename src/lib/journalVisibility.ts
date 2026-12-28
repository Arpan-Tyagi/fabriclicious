export function getTodayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isArticlePublished(
  publishDate: string,
  today: string = getTodayIST()
): boolean {
  if (!publishDate) return false;
  return publishDate <= today;
}
