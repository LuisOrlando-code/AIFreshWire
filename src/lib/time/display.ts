const UTC_TIME_ZONE = "UTC";

function parseDate(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatUtcDateTime(value: string | null | undefined) {
  const date = parseDate(value);
  if (!date) return "Unknown";

  return new Intl.DateTimeFormat("en-US", {
    timeZone: UTC_TIME_ZONE,
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date) + " UTC";
}

export function formatUtcTime(value: string | null | undefined) {
  const date = parseDate(value);
  if (!date) return "Unknown";

  return new Intl.DateTimeFormat("en-US", {
    timeZone: UTC_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date) + " UTC";
}

export function formatUtcDate(value: string | null | undefined) {
  const date = parseDate(value);
  if (!date) return "Unknown";

  return new Intl.DateTimeFormat("en-US", {
    timeZone: UTC_TIME_ZONE,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatRelativeAge(value: string | null | undefined, renderedAt?: string) {
  const date = parseDate(value);
  if (!date) return "Unknown";

  const baseDate = parseDate(renderedAt) || new Date();
  const diffMs = Math.max(0, baseDate.getTime() - date.getTime());
  const minutes = Math.floor(diffMs / 60000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  return formatUtcDate(value);
}

export function formatFeedTimestamp(value: string | null | undefined, renderedAt?: string) {
  const age = formatRelativeAge(value, renderedAt);
  const time = formatUtcTime(value);
  return age === "Unknown" || time === "Unknown" ? "Unknown" : `${age} / ${time}`;
}
