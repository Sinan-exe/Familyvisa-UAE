"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { CalendarPlus, ChevronLeft, ChevronRight } from "lucide-react";
import { Segmented } from "@/components/segmented";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { downloadCalendar, formatDay, formatFull, formatWeekday, type Day } from "@/lib/days";
import { useToday } from "@/lib/use-today";
import { MEMBERS, type MemberId } from "./hero-data";
import {
  ATTEST_DAYS,
  AXIS_DAYS,
  MAX_AHEAD,
  OCCASIONS,
  PAPERWORK,
  PERMIT_DAYS,
  PERMIT_VALID_DAYS,
  RESIDENCE_DAYS,
  leadDays,
  monthsFrom,
  planFor,
} from "./arrival-plan";

const DEFAULT_AHEAD = 84;

export function ArrivalPlanner() {
  // The page is prerendered, so today's date is only known in the browser.
  const browserToday = useToday();
  const ready = browserToday !== null;
  const today = browserToday ?? 0;

  const [who, setWho] = useState<MemberId>("spouse");
  const [attested, setAttested] = useState(false);
  const [ahead, setAhead] = useState(DEFAULT_AHEAD);
  // Jumps glide. Dragging must follow the finger exactly.
  const [glide, setGlide] = useState(false);
  const [moved, setMoved] = useState(false);

  const paperwork = PAPERWORK[who];
  const landing = today + ahead;
  const plan = planFor(landing, attested);
  const daysShort = today - plan.start;
  const late = daysShort > 0;
  const earliest = today + leadDays(attested);
  const occasions = OCCASIONS.filter(
    (occasion) => occasion.landing >= earliest && occasion.landing <= today + MAX_AHEAD,
  );

  function jumpTo(day: Day) {
    setGlide(true);
    setMoved(true);
    setAhead(day - today);
  }

  /** Left and width of a stretch of days, cut off at today. */
  function span(from: Day, to: Day): CSSProperties {
    const start = Math.max(from - today, 0);
    const end = Math.max(to - today, 0);
    return {
      left: `${(start / AXIS_DAYS) * 100}%`,
      width: `${((end - start) / AXIS_DAYS) * 100}%`,
    };
  }

  const by = (verb: string, day: Day) =>
    day <= today ? `${verb} today` : `${verb} by ${formatDay(day)}`;

  // Numbers and colours match the blocks on the strip.
  const steps = [
    {
      key: "attest",
      sticker: paperwork.sticker,
      badge: "bg-palm text-white",
      title: paperwork.attestTitle,
      date: attested ? "Done" : by("Start", plan.start),
      body: attested
        ? "Keep the original safe. You’ll need it for the next step."
        : [
            "Attested means officially stamped, so the UAE accepts it as real.",
            `Allow ${ATTEST_DAYS / 7} weeks. Some countries take longer.`,
            paperwork.attestExtra,
          ]
            .filter(Boolean)
            .join(" "),
    },
    {
      key: "permit",
      sticker: "/stickers/passport.webp",
      badge: "bg-[#6cc98a] text-ink",
      title: "Apply for their entry permit",
      date: by("Apply", plan.permitBy),
      body: [
        `This lets them enter the UAE to join you. Allow ${PERMIT_DAYS / 7} weeks.`,
        attested && plan.permitOpens > today
          ? `Don’t apply before ${formatDay(plan.permitOpens)}, because it runs out after ${PERMIT_VALID_DAYS} days.`
          : `Once you have it, they have ${PERMIT_VALID_DAYS} days to travel.`,
      ].join(" "),
    },
    {
      key: "land",
      sticker: "/stickers/suitcase.webp",
      badge: "bg-ink text-white",
      title: "They fly to the UAE",
      date: formatDay(landing),
      body: "They travel with their passports and a copy of the entry permit.",
    },
    {
      key: "residence",
      sticker: "/stickers/home.webp",
      badge: "bg-[#f3b562] text-ink",
      title: "Get their residence visa",
      date: by("Finish", plan.residenceBy),
      body: `This lets them live here with you. ${paperwork.residence} You have ${RESIDENCE_DAYS} days after they land.`,
    },
  ];

  const message = [
    `Hello! I’d like my ${paperwork.who} to land in the UAE on ${formatFull(landing)}.`,
    attested
      ? `The ${paperwork.certificate} is already attested.`
      : `The ${paperwork.certificate} is not attested yet.`,
    "Can you check this plan and tell me the cost?",
  ].join(" ");

  function saveDates() {
    const events = [
      ...(attested
        ? []
        : [{ day: Math.max(plan.start, today), title: `Start attesting the ${paperwork.certificate}` }]),
      { day: Math.max(plan.permitBy, today), title: "Last day to apply for the UAE entry permit" },
      { day: landing, title: `My ${paperwork.who} land in the UAE`.replace("spouse land", "spouse lands") },
      { day: plan.residenceBy, title: "Last day to finish the UAE residence visa" },
    ];
    downloadCalendar("uae-arrival-plan.ics", events);
  }

  const left = `${(ahead / AXIS_DAYS) * 100}%`;
  const move = glide ? "planner-glide" : "";

  return (
    <section id="plan" aria-labelledby="plan-title" className="px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2
            id="plan-title"
            className="text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
          >
            When do you want them here?
          </h2>
          <p className="mx-auto mt-4 max-w-[50ch] text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
            Drag the plane to the day you want them to land. We’ll show you the four steps to get
            there, and the date for each one.
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          <Segmented
            legend="Who is coming?"
            name="arriving"
            options={MEMBERS}
            value={who}
            onChange={setWho}
          />
        </div>

        {/* Everything below depends on today's date, so it holds its space until that is known. */}
        <div className={ready ? "" : "invisible"}>
          <div className="planner-sky mt-8 rounded-[1.75rem] px-8 pt-5 pb-4 sm:rounded-[2.25rem] sm:px-14 sm:pt-7 sm:pb-6">
            <div className="relative h-54 sm:h-60">
              {/* Flight path */}
              <div aria-hidden className="absolute inset-x-0 top-24 border-t-2 border-dashed border-white" />
              <div
                aria-hidden
                className={`absolute left-0 top-24 border-t-2 border-dashed border-palm ${move}`}
                style={{ width: left }}
              />

              {/* Runway: the time each stage takes */}
              <div
                aria-hidden
                className="absolute inset-x-0 top-36 h-9 overflow-hidden rounded-xl bg-white/70 sm:top-38 sm:h-11"
              >
                {!attested && (
                  <div
                    className={`planner-block text-white ${late ? "bg-danger" : "bg-palm"} ${move}`}
                    style={span(plan.start, plan.permitBy)}
                  >
                    {!late && 1}
                  </div>
                )}
                <div
                  className={`planner-block ${late && attested ? "bg-danger" : "bg-[#6cc98a]"} ${move}`}
                  style={span(plan.permitBy, landing)}
                >
                  {!late && 2}
                </div>
                <div
                  className={`planner-block bg-[#f3b562] ${move}`}
                  style={span(landing, plan.residenceBy)}
                >
                  4
                </div>
              </div>

              {/* Months */}
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-5 text-[0.8125rem] text-ink-soft">
                <span className="absolute left-0 font-medium text-ink">Today</span>
                {monthsFrom(today).map(({ day, label }) => {
                  const position = (day - today) / AXIS_DAYS;
                  if (position < 0.07) return null;
                  return (
                    <span
                      key={day}
                      className={`absolute -translate-x-1/2 ${
                        position < 0.18 ? "max-sm:hidden" : ""
                      }`}
                      style={{ left: `${position * 100}%` }}
                    >
                      {label}
                    </span>
                  );
                })}
              </div>

              {/* The slider sits under the plane, and lines up with the strip's day scale. */}
              <input
                type="range"
                min={0}
                max={MAX_AHEAD}
                value={ahead}
                onChange={(event) => {
                  setGlide(false);
                  setMoved(true);
                  setAhead(event.target.valueAsNumber);
                }}
                aria-label="Landing date"
                aria-valuetext={formatFull(landing)}
                className="planner-range absolute top-14 z-10 h-20"
                style={{ width: `calc(${(MAX_AHEAD / AXIS_DAYS) * 100}% + 5rem)` }}
              />
              <div
                aria-hidden
                className={`pointer-events-none absolute top-0 h-47 sm:h-51 ${move}`}
                style={{ left }}
              >
                <div className="absolute top-26 bottom-0 -ms-px w-0.5 bg-ink" />
                <span className="absolute top-29.5 flex size-6 -translate-x-1/2 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
                  3
                </span>
                <Image
                  src="/stickers/plane.webp"
                  alt=""
                  width={192}
                  height={192}
                  className="sticker absolute top-12 -left-12 size-24! max-w-none rotate-[24deg]"
                />
                <span
                  className="absolute top-0 rounded-full bg-ink px-3.5 py-1.5 text-[0.9375rem] font-medium whitespace-nowrap text-white tabular-nums"
                  style={{ transform: `translateX(-${12 + (ahead / MAX_AHEAD) * 60}%)` }}
                >
                  They land {formatWeekday(landing)}
                </span>
                {/* Goes away once they have moved the plane. */}
                <span
                  className={`absolute top-18 left-13 flex h-8 items-center gap-0.5 rounded-full bg-white px-2 text-sm font-medium whitespace-nowrap transition-opacity duration-300 ${
                    moved ? "opacity-0" : ""
                  }`}
                >
                  <ChevronLeft size={16} strokeWidth={2} absoluteStrokeWidth />
                  Drag me
                  <ChevronRight size={16} strokeWidth={2} absoluteStrokeWidth />
                </span>
              </div>
            </div>
          </div>

          {occasions.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {occasions.map(({ label, landing: day }) => (
                <button
                  key={day}
                  type="button"
                  aria-pressed={day === landing}
                  onClick={() => jumpTo(day)}
                  className="min-h-11 cursor-pointer rounded-full border border-line px-4.5 text-[0.9375rem] text-ink-soft transition-[background-color,border-color,color,scale] duration-150 ease-out hover:border-ink-faint hover:text-ink active:scale-[0.97] aria-pressed:border-transparent aria-pressed:bg-highlight aria-pressed:text-ink"
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <div className="mt-10 flex min-h-36 flex-col items-center justify-center text-center sm:min-h-32">
            <p
              aria-live="polite"
              className="text-[clamp(1.375rem,3.2vw,2.25rem)] leading-[1.4] font-bold tracking-[-0.025em] text-balance text-ink-faint"
            >
              {late ? (
                <>
                  That’s {daysShort} {daysShort === 1 ? "day" : "days"} too soon.{" "}
                  <span className="text-ink">
                    Choose {formatDay(earliest)} <span className="whitespace-nowrap">or later.</span>
                  </span>
                </>
              ) : (
                <>
                  For them to land on {formatDay(landing)},{" "}
                  <span className="text-ink">
                    {attested ? "apply for the permit" : "start the paperwork"}{" "}
                    {plan.start === today ? "" : "by"}{" "}
                    <span className="highlight inline-block ps-[0.3em] whitespace-nowrap tabular-nums">
                      {plan.start === today ? "today" : formatDay(plan.start)}
                    </span>
                  </span>
                </>
              )}
            </p>
            {late && (
              <button
                type="button"
                onClick={() => jumpTo(earliest)}
                className="mt-3 min-h-11 cursor-pointer rounded-full bg-highlight px-5 font-medium transition-[scale] duration-150 ease-out active:scale-[0.97]"
              >
                Move the plane to {formatDay(earliest)}
              </button>
            )}
          </div>

          <ol className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ key, sticker, badge, date, title, body }, index) => (
              <li key={key} className="flex gap-4 lg:block">
                <Image
                  src={sticker}
                  alt=""
                  width={144}
                  height={144}
                  className="sticker size-16! shrink-0 lg:size-18!"
                />
                <div className="lg:mt-4">
                  <h3 className="flex gap-2.5 text-[1.0625rem] leading-6 font-semibold text-pretty lg:min-h-12">
                    <span
                      aria-hidden
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full text-sm ${badge}`}
                    >
                      {index + 1}
                    </span>
                    {title}
                  </h3>
                  <p className="mt-2 text-[1.375rem] leading-tight font-bold tracking-[-0.02em] tabular-nums">{date}</p>
                  {/* Above the text, so ticking it never moves it. */}
                  {key === "attest" && (
                    <label className="mt-2 mb-3 flex min-h-11 w-fit cursor-pointer items-center gap-2.5 rounded-full bg-mist ps-3.5 pe-4.5 text-[0.9375rem] font-medium transition-[background-color] duration-150 hover:bg-line has-checked:bg-highlight">
                      <input
                        type="checkbox"
                        checked={attested}
                        onChange={(event) => {
                          setGlide(true);
                          setAttested(event.target.checked);
                        }}
                        className="size-5 cursor-pointer accent-palm"
                      />
                      I’ve already done this
                    </label>
                  )}
                  <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-pretty text-ink-soft">
                    {body}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <WhatsAppButton message={message}>Check this plan on WhatsApp</WhatsAppButton>
            <button
              type="button"
              onClick={saveDates}
              disabled={late}
              className="flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-mist ps-5 pe-6 font-medium transition-[background-color,scale] duration-150 ease-out hover:bg-line active:scale-[0.97] disabled:invisible"
            >
              <CalendarPlus size={18} strokeWidth={2} absoluteStrokeWidth aria-hidden />
              Save dates to my calendar
            </button>
          </div>
          <p className="mx-auto mt-5 max-w-[60ch] text-center text-sm leading-relaxed text-pretty text-ink-soft">
            These are planning estimates, not guarantees. Timing depends on the issuing country and
            on immigration approval, so book flights after the permit is issued.
          </p>
        </div>
      </div>
    </section>
  );
}
