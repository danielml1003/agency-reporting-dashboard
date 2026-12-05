import { daysFrom } from "../calendar";
import type { IsoDate, Week } from "../report-data";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "Asked brand for top-up 12 Nov." in a week's internal comment.
const TOP_UP_REQUEST = /top-up\D{0,10}?(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/i;

export type TopUpRequest = { requestedOn: IsoDate; daysWaiting: number };

// Decision 4: the latest top-up request in the brand's weekly comments that
// no top-up has answered since, with how long it has waited by `today`.
export function findOpenTopUpRequest(
  weeks: readonly Pick<Week, "year" | "endDate" | "topUpCents" | "internalComment">[],
  today: IsoDate,
): TopUpRequest | null {
  const requests = weeks.flatMap((week) => {
    const requestedOn = parseRequestDate(week.internalComment, week.year);
    return requestedOn ? [requestedOn] : [];
  });
  const requestedOn = requests.sort().at(-1);
  if (!requestedOn) return null;
  const isAnswered = weeks.some((week) => week.topUpCents > 0 && week.endDate >= requestedOn);
  return isAnswered ? null : { requestedOn, daysWaiting: daysFrom(requestedOn, today) };
}

function parseRequestDate(comment: string | null, year: number): IsoDate | null {
  const match = comment ? TOP_UP_REQUEST.exec(comment) : null;
  if (!match) return null;
  const month = MONTHS.findIndex((name) => name.toLowerCase() === match[2].toLowerCase()) + 1;
  return `${year}-${String(month).padStart(2, "0")}-${match[1].padStart(2, "0")}`;
}
