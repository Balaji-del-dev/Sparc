/**
 * One purpose, and the choice about it.
 *
 * The most carefully specified control in the system, because it is where the
 * statute meets the interface:
 *
 * - **Nothing is pre-ticked.** s.6(1) requires an affirmative action, and a
 *   box that arrives ticked is not one.
 * - **Yes and No are the same size, the same weight and the same distance from
 *   the thumb.** Making refusal harder to reach than agreement is the dark
 *   pattern the Act is aimed at, and a design that nudges is a design that
 *   produces consent nobody can defend.
 * - **The retention period and the categories are on the control**, not behind
 *   a link. Rule 3(b) requires them to be given, and giving them somewhere the
 *   person has to go looking is not giving them.
 */
"use client";

import { Check, Clock, Database, ListChecks, X } from "lucide-react";

import { formatDuration, humanise } from "@/lib/format";
import type { Purpose } from "@/types";
import { RichText } from "@/components/data-display/rich-text";
import { isRich } from "@/lib/rich-text";

export function PurposeChoice({
  purpose,
  value,
  onChange,
}: {
  purpose: Purpose;
  value: boolean | undefined;
  onChange: (value: boolean) => void;
}) {
  const name = `purpose-${purpose.purpose_uuid}`;

  return (
    <fieldset className="purpose">
      <legend>{purpose.name}</legend>
      <p className="purpose-about">{purpose.description}</p>

<<<<<<< HEAD
      <RichText text={purpose.description} className="text-sm text-text-muted" />
      {isRich(purpose.uses) ? (
        <div className="mt-2 text-xs text-text-muted">
          <p className="font-medium text-text">What this allows:</p>
          <RichText text={purpose.uses} className="mt-0.5" />
        </div>
      ) : (
        <p className="mt-2 text-xs text-text-muted">
          <span className="font-medium text-text">What this allows: </span>
          {purpose.uses}
        </p>
      )}

      <dl className="mt-3 grid gap-1 text-xs text-text-subtle sm:grid-cols-2">
        <div>
          <dt className="inline font-medium">Data collected: </dt>
          <dd className="inline">
            {purpose.data_categories.map((c) => humanise(c)).join(", ")}
          </dd>
        </div>
        <div>
          <dt className="inline font-medium">Kept for: </dt>
          <dd className="inline">{formatDuration(purpose.retention_period)}</dd>
        </div>
=======
      <dl className="purpose-facts">
        {[
          { icon: ListChecks, label: "What this allows", value: purpose.uses },
          {
            icon: Database,
            label: "Data collected",
            value: purpose.data_categories.map((c) => humanise(c)).join(", "),
          },
          {
            icon: Clock,
            label: "Kept for",
            value: formatDuration(purpose.retention_period),
          },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label}>
            <Icon aria-hidden="true" />
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
>>>>>>> feature/console-redesign
      </dl>

      <div
        className="purpose-answer"
        role="radiogroup"
        aria-label={`Your choice for ${purpose.name}`}
      >
        <label data-answer="yes">
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={value === true}
            onChange={() => onChange(true)}
          />
          <Check aria-hidden="true" />I agree
        </label>
        <label data-answer="no">
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={value === false}
            disabled={purpose.is_mandatory}
            onChange={() => onChange(false)}
          />
          <X aria-hidden="true" />
          {purpose.is_mandatory ? "Cannot be refused" : "I do not agree"}
        </label>
      </div>
    </fieldset>
  );
}
