"use client";

import * as React from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toDateTimeLocal(date: Date) {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 16);
}

function parseValue(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getMonthDays(month: Date) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingBlanks = firstDay.getDay();

  return [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => new Date(year, monthIndex, index + 1)),
  ];
}

function isSameDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

export default function DateTimePicker({
  id,
  value,
  onChange,
  disabled,
  placeholder = "Pick date and time",
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const selectedDate = parseValue(value);
  const [open, setOpen] = React.useState(false);
  const [visibleMonth, setVisibleMonth] = React.useState(() => selectedDate || new Date());
  const [time, setTime] = React.useState(() => value?.slice(11, 16) || "09:00");

  React.useEffect(() => {
    const parsed = parseValue(value);
    if (parsed) {
      setVisibleMonth(parsed);
      setTime(value.slice(11, 16) || "09:00");
    }
  }, [value]);

  const monthDays = getMonthDays(visibleMonth);

  const selectDate = (date: Date) => {
    const [hours, minutes] = time.split(":").map(Number);
    const nextDate = new Date(date);
    nextDate.setHours(hours || 0, minutes || 0, 0, 0);
    onChange(toDateTimeLocal(nextDate));
  };

  const updateTime = (nextTime: string) => {
    setTime(nextTime);

    if (selectedDate) {
      const [hours, minutes] = nextTime.split(":").map(Number);
      const nextDate = new Date(selectedDate);
      nextDate.setHours(hours || 0, minutes || 0, 0, 0);
      onChange(toDateTimeLocal(nextDate));
    }
  };

  const label = selectedDate
    ? selectedDate.toLocaleString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          disabled={disabled}
          className="flex h-12 w-full items-center justify-between rounded-xl border border-border bg-background px-4 text-left text-sm outline-none transition hover:bg-accent focus:border-primary disabled:opacity-50"
        >
          <span className={selectedDate ? "text-foreground" : "text-muted-foreground"}>{label}</span>
          <CalendarDays className="size-4 text-muted-foreground" />
        </button>
      </PopoverTrigger>

      <PopoverContent>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1))}
            className="flex size-9 items-center justify-center rounded-xl transition hover:bg-accent"
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" />
          </button>
          <p className="text-sm font-semibold">
            {visibleMonth.toLocaleDateString([], { month: "long", year: "numeric" })}
          </p>
          <button
            type="button"
            onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1))}
            className="flex size-9 items-center justify-center rounded-xl transition hover:bg-accent"
            aria-label="Next month"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted-foreground">
          {weekDays.map((day) => (
            <div key={day} className="py-1">{day}</div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1">
          {monthDays.map((date, index) => (
            <div key={date?.toISOString() || `blank-${index}`} className="aspect-square">
              {date && (
                <button
                  type="button"
                  onClick={() => selectDate(date)}
                  className={`flex size-full items-center justify-center rounded-xl text-sm transition hover:bg-accent ${
                    selectedDate && isSameDay(date, selectedDate)
                      ? "bg-primary font-semibold text-primary-foreground hover:bg-primary"
                      : ""
                  }`}
                >
                  {date.getDate()}
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-background px-3 py-2">
          <Clock3 className="size-4 text-muted-foreground" />
          <input
            type="time"
            value={time}
            onChange={(event) => updateTime(event.target.value)}
            className="h-9 flex-1 bg-transparent text-sm outline-none"
          />
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-border text-sm font-semibold transition hover:bg-accent"
          >
            <X className="size-4" />
            Clear
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="h-10 flex-1 rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Done
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}