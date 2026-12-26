/**
 * The data subject's own record.
 *
 * Three things she is entitled to see, and all three are here:
 *
 * - **What she agreed to**, per purpose.
 * - **The exact words she was shown** — matched on the hash copied into her
 *   artefact at capture, not the live notice, so a later correction cannot
 *   silently repoint her record at text she never saw.
 * - **Who her data was shared with** (s.11(1)(b)), answered from `export_line`
 *   rather than by somebody parsing an archived CSV.
 *
 * Laid out as the staff console's registers are (2026-12-25): the list, with its
 * search and filters; a record of its own behind each line (`?consent=`); and who
 * her data went to as a second list (`?view=sharing`). Which of them is open is in
 * the address, so Back, a reload and a link from a request all find it.
 */
"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { useAddress } from "@/components/data-display/url-state";
import { PageHeader } from "@/components/layout/app-shell";
import { Button, Card, EmptyState, Skeleton } from "@/components/ui/primitives";
import { EmptyConsent } from "@/components/ui/graphics";
import { useMyConsents } from "@/features/my-consents";
import { ConsentList } from "@/features/my-consents/components/consent-list";
import { ConsentRecord } from "@/features/my-consents/components/consent-record";
import { LoadFailed } from "@/components/data-display/load-failed";
import { SharingList } from "@/features/my-consents/components/sharing-list";
import { HomeStrip } from "@/features/rights/components/home-strip";
<<<<<<< HEAD
import { ApiError } from "@/lib/errors";
import {
  cn,
  formatDate,
  formatDateTime,
  formatDuration,
  humanise,
  saveBlob,
  shortHash,
} from "@/lib/format";
import { useToast } from "@/providers";
import type { MyConsent } from "@/types";

import { RichText } from "@/components/data-display/rich-text";

/** The list's last row, which opens who her data went to. */
const SHARING = "sharing";

interface Disclosure {
  export_uuid: string;
  export_type: string;
  exported_at: string;
  project_name: string;
  site_label: string;
  processor_name: string | null;
}

/**
 * Where a consent stands. Anything still granted can still be withdrawn -
 * including what remains after she withdrew one purpose of several:
 * `is_withdrawal` records that act; it does not mean nothing is left.
 */
function stateOf(c: MyConsent): "withdrawn" | "declined" | "partial" | "consented" {
  if (c.granted_count === 0) return c.is_withdrawal ? "withdrawn" : "declined";
  return c.granted_count < c.purpose_count ? "partial" : "consented";
}

/** How much of what she was asked she agreed to: "2 of 2 purposes". */
function purposeCount(granted: number, total: number): string {
  return `${granted} of ${total} ${total === 1 ? "purpose" : "purposes"}`;
}
=======
>>>>>>> feature/console-redesign

export default function MyConsentsPage() {
  const params = useSearchParams();
  const consent = params.get("consent");
  if (consent) return <RecordView uuid={consent} />;

  if (params.get("view") === "sharing") {
    return (
      <>
        <PageHeader
          title="Data sharing"
          description="Organisations that received your data."
          back={{ href: "/my-consents", label: "All consents" }}
        />
        <SharingList />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="My consents"
        description="Your consents, the notices you were shown and where your data was shared. You can withdraw at any time."
      />
      <HomeStrip />
      <ConsentList />
    </>
  );
}

function RecordView({ uuid }: { uuid: string }) {
  const router = useRouter();
  const consents = useMyConsents();
  // The list's filters stay in the address, so the way back finds them as set.
  const address = useAddress("/my-consents");
  const back = address({ consent: null });
  const record = consents.data?.find((c) => c.consent_uuid === uuid);

  return (
<<<<<<< HEAD
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold">{consent.project_name}</h2>
          <p className="mt-1 text-xs text-text-muted">
            {consent.notice_code} v{consent.version} · {humanise(consent.language_code)} ·{" "}
            {consent.granted_count === 0 && !consent.is_withdrawal ? "declined" : "given"}{" "}
            {formatDateTime(consent.affirmative_action_at)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StatusBadge kind="consent" value={stateOf(consent)} />
          {active && (
            <Button variant="subtle" size="sm" onClick={() => setConfirming("all")}>
              <ShieldOff className="size-4" />
              Withdraw consent
            </Button>
          )}
        </div>
      </div>

      {confirming && (
        <Alert
          tone="warning"
          title={
            confirming === "all" ? "Withdraw all purposes?" : `Withdraw “${confirming.name}”?`
          }
        >
          <p>
            Processing for {confirming === "all" ? "these purposes" : "this purpose"} stops. Data
            already collected is not deleted; to have it erased, make a rights request.
          </p>
          <div className="mt-3 flex gap-2">
            <Button variant="danger" size="sm" loading={withdraw.isPending} onClick={doWithdraw}>
              Withdraw
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirming(null)}>
              Cancel
            </Button>
          </div>
        </Alert>
      )}

      <Tabs
        value={tab}
        onValueChange={(next) => setTab(next as DetailTab)}
        label="This consent"
        layout="underline"
      >
        <TabList>
          <Tab value="purposes" count={consent.purpose_count}>
            Purposes
          </Tab>
          <Tab value="notice">Notice</Tab>
          <Tab value="history">History</Tab>
        </TabList>

        <TabPanel value="purposes" className="pt-4">
          {grants.isLoading ? (
            <Skeleton className="h-24" />
          ) : grants.error ? (
            <LoadFailed what="your purposes" error={grants.error} retry={grants.refetch} />
          ) : (
            <ul className="space-y-2" aria-label="Purposes">
              {grants.data?.map((grant) => (
                <li key={grant.purpose_uuid} className="rounded-md border border-border p-3">
                  {/* Not wrapped: the badge and Withdraw stay at the right of
                      every purpose, however long its description. */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{grant.name}</p>
                      <RichText
                        text={grant.description}
                        className="mt-0.5 text-xs text-text-muted"
                      />
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <StatusBadge
                        kind="consent"
                        value={grant.granted ? "consented" : "declined"}
                        dot={false}
                      />
                      {grant.granted && active && (
                        <Button
                          variant="subtle"
                          size="sm"
                          aria-label={`Withdraw ${grant.name}`}
                          onClick={() =>
                            setConfirming({ purpose_uuid: grant.purpose_uuid, name: grant.name })
                          }
                        >
                          Withdraw
                        </Button>
                      )}
                    </div>
                  </div>
                  <dl className="mt-2 grid gap-1 text-xs text-text-subtle sm:grid-cols-2">
                    <div>
                      <dt className="inline font-medium">Data: </dt>
                      <dd className="inline">{grant.data_categories.map(humanise).join(", ")}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium">Kept for: </dt>
                      <dd className="inline">{formatDuration(grant.retention_period)}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          )}
        </TabPanel>

        <TabPanel value="notice" className="pt-4">
          {tab === "notice" && (
            <ServedNotice consentUuid={consent.consent_uuid} languageCode={consent.language_code} />
          )}
        </TabPanel>

        {/* Every consent has a history, refused ones included. That is the
            point: "freely given" is not demonstrable if somebody cannot see
            that their refusal was recorded, when, and against which notice. */}
        <TabPanel value="history" className="pt-4">
          {tab === "history" && <History consentUuid={consent.consent_uuid} />}
        </TabPanel>
      </Tabs>

      <DownloadRecord consentUuid={consent.consent_uuid} />
    </div>
  );
}

function History({ consentUuid }: { consentUuid: string }) {
  const trail = useMyConsentTrail(consentUuid);
  return (
    <div>
      <p className="mb-3 text-xs text-text-muted">Every change to this consent, oldest first.</p>
      {trail.error ? (
        <LoadFailed what="the history of this consent" error={trail.error} retry={trail.refetch} />
      ) : (
        <ActivityFeed
          entries={trail.data}
          isLoading={trail.isLoading}
          order="oldest"
          emptyTitle="Nothing recorded yet"
          emptyDescription="Entries appear here as things happen to this record."
        />
      )}
    </div>
  );
}

/** Her copy of the record, as a PDF to keep (2026-10-15). */
function DownloadRecord({ consentUuid }: { consentUuid: string }) {
  const toast = useToast();
  const [busy, setBusy] = React.useState(false);

  async function download() {
    setBusy(true);
    try {
      const got = await downloadMyConsentRecord(consentUuid);
      saveBlob(got.blob, got.filename);
    } catch (err) {
      toast.error(
        "Could not make the PDF",
        err instanceof ApiError ? err.userMessage() : "Try again in a minute.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="secondary" size="sm" loading={busy} onClick={download}>
      <FileDown className="size-4" />
      Download record
    </Button>
  );
}

/** The exact notice she was given, as it was when she decided. */
function ServedNotice({
  consentUuid,
  languageCode,
}: {
  consentUuid: string;
  /** The rendition she was shown, so the text is marked as that language. */
  languageCode: string;
}) {
  const served = useMyConsentNotice(consentUuid);

  if (served.isLoading) return <Skeleton className="h-32" />;
  if (served.error) {
    return (
      <LoadFailed what="the notice you were given" error={served.error} retry={served.refetch} />
    );
  }

  const data = served.data as
    | {
        rendered_text: string;
        notice_content_hash: string;
        served_at: string;
        integrity: string;
        hash_matches: boolean;
      }
    | undefined;

  if (!data) return null;

  return (
    <div className="rounded-md border border-border bg-bg-subtle p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium tracking-wide text-text-subtle uppercase">
          Shown {formatDateTime(data.served_at)}
        </p>
        <span
          className={[
            "text-xs",
            data.hash_matches ? "text-success-text" : "text-danger-text",
          ].join(" ")}
        >
          {data.hash_matches ? "Integrity verified" : "Integrity check failed"}
        </span>
      </div>

      <RichText
        lang={langTag(languageCode)}
        text={data.rendered_text}
        className="max-h-96 overflow-y-auto text-sm leading-relaxed"
      />

      <p className="mt-3 text-xs">
        <span className="text-text-subtle">Notice hash: </span>
        <Mono>{shortHash(data.notice_content_hash, 12)}</Mono>
      </p>

      {!data.hash_matches && (
        <Alert tone="danger" className="mt-3">
          {data.integrity}
        </Alert>
      )}
    </div>
  );
}

/** Who her data went to (s.11(1)(b)): each file of it sent to a processor. */
function Sharing({
  items,
  isLoading,
  error,
  retry,
}: {
  items: Disclosure[];
  isLoading: boolean;
  error: unknown;
  retry: () => unknown;
}) {
  return (
    <div>
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Share2 className="size-4" aria-hidden="true" />
        Data sharing
      </h2>
      <p className="mt-1 mb-4 text-xs text-text-muted">Organisations that received your data.</p>

      {isLoading ? (
        <Skeleton className="h-20" />
      ) : error ? (
        <LoadFailed what="where your data was shared" error={error} retry={retry} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No sharing recorded"
          description="None of your data has been sent to another organisation."
=======
    <>
      <PageHeader
        title={record?.project_name ?? "Consent"}
        back={{ href: back, label: "All consents" }}
        heading={false}
      />
      {record ? (
        <ConsentRecord
          key={record.consent_uuid}
          consent={record}
          onReplaced={(next) => router.replace(address({ consent: next }))}
        />
      ) : consents.isLoading || consents.isFetching ? (
        <Skeleton className="h-56 rounded-2xl" />
      ) : consents.error ? (
        <LoadFailed
          what="this consent"
          error={consents.error}
          retry={() => consents.refetch()}
>>>>>>> feature/console-redesign
        />
      ) : (
        // An older record: a change writes a new one, and the list has the latest.
        <Card>
          <EmptyState
            illustration={<EmptyConsent />}
            title="This record is not in your list"
            description="It may have been replaced when you changed your consent. Your list has the latest one."
            action={
              <Button variant="secondary" onClick={() => router.push(back)}>
                All consents
              </Button>
            }
          />
        </Card>
      )}
    </>
  );
}
