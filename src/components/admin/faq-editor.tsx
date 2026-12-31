"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { Faq } from "@/lib/site";
import { useAdminForm } from "./admin-form";
import { Field, inputClass, quietButton } from "./ui";

const icon =
  "flex size-11 cursor-pointer items-center justify-center rounded-lg text-ink-soft hover:bg-mist hover:text-ink disabled:cursor-default disabled:opacity-35";

export function FaqEditor({ name, faqs }: { name: string; faqs: Faq[] }) {
  const { touch } = useAdminForm();
  const [rows, setRows] = useState(() => faqs.map((faq, key) => ({ ...faq, key })));

  const change = (next: typeof rows) => {
    setRows(next);
    touch();
  };
  const move = (from: number, to: number) => {
    const next = [...rows];
    next.splice(to, 0, ...next.splice(from, 1));
    change(next);
  };

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(rows.map(({ question, answer }) => ({ question, answer })))} />
      <ul className="space-y-6">
        {rows.map((row, index) => (
          <li key={row.key} className="border-b border-line pb-5">
            <div className="space-y-3">
              <Field label={`Question ${index + 1}`}>
                <input
                  value={row.question}
                  maxLength={300}
                  onChange={(event) => setRows(rows.map((other) => (other === row ? { ...row, question: event.target.value } : other)))}
                  className={inputClass}
                />
              </Field>
              <Field label="Answer">
                <textarea
                  value={row.answer}
                  rows={3}
                  maxLength={3000}
                  onChange={(event) => setRows(rows.map((other) => (other === row ? { ...row, answer: event.target.value } : other)))}
                  className={inputClass}
                />
              </Field>
            </div>
            <div className="mt-1 flex justify-end">
              <button type="button" disabled={index === 0} onClick={() => move(index, index - 1)} className={icon}>
                <ArrowUp size={18} aria-hidden />
                <span className="sr-only">Move question {index + 1} up</span>
              </button>
              <button type="button" disabled={index === rows.length - 1} onClick={() => move(index, index + 1)} className={icon}>
                <ArrowDown size={18} aria-hidden />
                <span className="sr-only">Move question {index + 1} down</span>
              </button>
              <button type="button" onClick={() => change(rows.filter((other) => other !== row))} className={icon}>
                <Trash2 size={18} aria-hidden />
                <span className="sr-only">Remove question {index + 1}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => change([...rows, { question: "", answer: "", key: Math.max(-1, ...rows.map(({ key }) => key)) + 1 }])}
        className={`${quietButton} mt-5`}
      >
        <Plus size={18} aria-hidden />
        Add a question
      </button>
    </div>
  );
}
