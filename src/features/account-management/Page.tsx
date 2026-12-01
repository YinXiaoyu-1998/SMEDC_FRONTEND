import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router";

import { WebApiError } from "@/api/client";
import { permissionsQueryKey } from "@/api/permissions";
import { useSession } from "@/api/session";
import { PageFrame } from "@/app/PageFrame";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { AdminIcon } from "@/ui/AdminIcon";
import { Button } from "@/ui/Button";
import { errorKeyFor } from "@/ui/errors";
import { useDrawerExit } from "@/ui/useDrawerExit";
import { AccountList } from "./AccountList";
import { AccountConflictReview } from "./AccountConflictReview";
import {
  createOrganizationAccount,
  listOrganizationAccounts,
  resendOrganizationInvitation,
  type Account,
  type CreateAccount,
} from "./api";
import { CreateAccountDrawer } from "./CreateAccountDrawer";
import { accountDraftPayload, type AccountDraft } from "./draft";
import { InviteForm } from "./InviteForm";
import {
  accountMessages,
  type AccountMessage,
  type AccountText,
} from "./messages";
import styles from "./Page.module.css";

const emptyDraft: AccountDraft = { email: "", role: "", clearance: "" };

const deliveryFeedback = {
  create: {
    submitted: "createSubmitted",
    failed: "createFailed",
    unknown: "createUnknown",
  },
  resend: {
    submitted: "resendSubmitted",
    failed: "resendFailed",
    unknown: "resendUnknown",
  },
} as const;

type AccountWrite =
  | {
      readonly kind: "create";
      readonly account: Omit<CreateAccount, "expectedVersion">;
    }
  | { readonly kind: "resend"; readonly account: Account };

interface WriteConflict {
  readonly operation: AccountWrite;
  readonly previousVersion: string;
  readonly previousAccount: Account | undefined;
}

function matchingAccount(
  accounts: readonly Account[],
  operation: AccountWrite,
) {
  if (operation.kind === "resend") {
    return accounts.find(
      (account) => account.userAccountId === operation.account.userAccountId,
    );
  }
  const email = operation.account.email.trim().normalize("NFC").toLowerCase();
  return accounts.find(
    (account) => account.email.trim().normalize("NFC").toLowerCase() === email,
  );
}

const writeErrorMessages: Readonly<Record<string, AccountMessage>> = {
  ACCOUNT_EMAIL_ALREADY_EXISTS: "sameOrgDuplicate",
  ACCOUNT_EMAIL_UNAVAILABLE: "emailUnavailable",
  ACCOUNT_INVITATIONS_DISABLED: "formUnavailable",
  ACCOUNT_INVITATION_NOT_ELIGIBLE: "notEligible",
  ACCOUNT_INVITATION_RATE_LIMITED: "resendRate",
  AUTHORIZATION_VERSION_CONFLICT: "versionConflict",
};

export function AccountManagementPage() {
  const { orgId = "" } = useParams<"orgId">();
  const session = useSession().data;

  return (
    <OrganizationAccounts
      key={JSON.stringify([orgId, session?.identity.userAccountId])}
      orgId={orgId}
      actorId={session?.identity.userAccountId}
      csrfToken={session?.csrfToken ?? ""}
    />
  );
}

function OrganizationAccounts({
  orgId,
  actorId,
  csrfToken,
}: {
  readonly orgId: string;
  readonly actorId: string | undefined;
  readonly csrfToken: string;
}) {
  const { locale, t } = useText();
  const text: AccountText = (key) =>
    accountMessages[key][locale === "zh" ? 0 : 1];
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["organization-accounts", orgId, actorId],
    queryFn: ({ signal }) => listOrganizationAccounts(orgId, signal),
    retry: false,
  });
  const [draft, setDraft] = useState(emptyDraft);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [write, setWrite] = useState<AccountWrite>();
  const busy = write !== undefined;
  const createBusy = write?.kind === "create";
  const writing = useRef(false);
  const [conflict, setConflict] = useState<WriteConflict>();
  const [feedback, setFeedback] = useState<AccountMessage>();
  const [createError, setCreateError] = useState<unknown>();
  const [resendError, setResendError] = useState<unknown>();
  const opener = useRef<HTMLButtonElement>(null);
  const data = query.isError ? undefined : query.data;
  const allowWrite =
    data?.invitationsEnabled === true && !query.isFetching && csrfToken !== "";
  const createConflict =
    conflict?.operation.kind === "create" ? conflict : undefined;
  const resendConflict =
    conflict?.operation.kind === "resend" ? conflict : undefined;
  const payload = accountDraftPayload(draft);
  const dirty =
    drawerOpen &&
    (draft.email !== "" ||
      draft.role !== "" ||
      draft.clearance !== "" ||
      createConflict !== undefined);
  const latestConflictAccount =
    conflict && data
      ? matchingAccount(data.accounts, conflict.operation)
      : undefined;

  function closeDrawer() {
    setDrawerOpen(false);
    setDraft(emptyDraft);
    setCreateError(undefined);
    setConflict((current) =>
      current?.operation.kind === "create" ? undefined : current,
    );
  }

  const exit = useDrawerExit({
    dirty,
    busy: createBusy,
    onDiscard: closeDrawer,
  });

  function openDrawer() {
    if (!allowWrite || busy || conflict !== undefined) return;
    setDraft(emptyDraft);
    setCreateError(undefined);
    setDrawerOpen(true);
  }

  async function runWrite(operation: AccountWrite) {
    if (!allowWrite || !data || writing.current) return;
    writing.current = true;
    setWrite(operation);
    setFeedback(undefined);
    if (operation.kind === "create") {
      setCreateError(undefined);
    } else {
      setResendError(undefined);
    }
    const expectedVersion = data.authorizationVersion;
    try {
      const result =
        operation.kind === "create"
          ? await createOrganizationAccount(orgId, csrfToken, {
              ...operation.account,
              expectedVersion,
            })
          : await resendOrganizationInvitation(
              orgId,
              csrfToken,
              operation.account.userAccountId,
              { expectedVersion },
            );
      await query.refetch();
      setFeedback(deliveryFeedback[operation.kind][result.deliveryStatus]);
      setConflict(undefined);
      if (operation.kind === "create") {
        closeDrawer();
      } else {
        setResendError(undefined);
      }
    } catch (failure) {
      await query.refetch();
      if (operation.kind === "create") {
        setCreateError(failure);
      } else {
        setResendError(failure);
      }
      if (
        failure instanceof WebApiError &&
        failure.code === "AUTHORIZATION_VERSION_CONFLICT"
      ) {
        setConflict({
          operation,
          previousVersion: expectedVersion,
          previousAccount: matchingAccount(data.accounts, operation),
        });
      }
    } finally {
      void queryClient.invalidateQueries({
        queryKey: permissionsQueryKey(orgId),
      });
      writing.current = false;
      setWrite(undefined);
    }
  }

  function errorText(failure: unknown) {
    if (!(failure instanceof WebApiError)) return text("uncertain");
    const message = writeErrorMessages[failure.code];
    if (message) return text(message);
    if (failure.status === 0 || failure.status >= 500 || failure.status < 400) {
      return text("uncertain");
    }
    return t(errorKeyFor(failure));
  }

  const errorBlock = (failure: unknown) =>
    failure === undefined ? null : (
      <p className={styles.error} role="alert">
        {errorText(failure)}
      </p>
    );

  const listError = (
    <div className={styles.list}>
      <p className={styles.error} role="alert">
        {text("listFailed")}
      </p>
      <div>
        <ActionButton
          label={text("retryList")}
          variant="secondary"
          busy={query.isFetching}
          disabled={busy}
          onRun={() => {
            void query.refetch();
          }}
        />
      </div>
    </div>
  );

  return (
    <PageFrame
      title={t("nav.accounts")}
      subtitle={text("subtitle")}
      icon="person"
    >
      <div className={styles.content}>
        {data && !data.invitationsEnabled && !createConflict ? (
          <p className={styles.notice}>{text("formUnavailable")}</p>
        ) : null}
        {feedback ? (
          <p className={styles.notice} role="status">
            {text(feedback)}
          </p>
        ) : null}
        {errorBlock(resendError)}
        {resendConflict ? (
          <AccountConflictReview
            key={`${resendConflict.operation.kind}:${resendConflict.previousVersion}`}
            kind={resendConflict.operation.kind}
            targetEmail={resendConflict.operation.account.email}
            previousVersion={resendConflict.previousVersion}
            previousAccount={resendConflict.previousAccount}
            latestVersion={data?.authorizationVersion}
            latestAccount={latestConflictAccount}
            disabled={!allowWrite || busy}
            busy={busy}
            onContinue={() => {
              void runWrite(resendConflict.operation);
            }}
            onCancel={() => {
              setConflict(undefined);
              setResendError(undefined);
            }}
            text={text}
          />
        ) : null}
        {!drawerOpen && query.isError ? (
          listError
        ) : (
          <section className={styles.list}>
            <div className={styles.listHeader}>
              <h2 className={styles.sectionTitle}>{text("list")}</h2>
              {data?.invitationsEnabled ? (
                <Button
                  disabled={!allowWrite || busy || conflict !== undefined}
                  onClick={(event) => {
                    opener.current = event.currentTarget;
                    openDrawer();
                  }}
                >
                  <AdminIcon name="plus" />
                  {text("create")}
                </Button>
              ) : null}
            </div>
            <AccountList
              accounts={data?.accounts ?? []}
              loading={query.isPending}
              resendEnabled={data?.invitationsEnabled === true}
              resendDisabled={!allowWrite || busy || conflict !== undefined}
              resendingId={
                write?.kind === "resend" && !conflict
                  ? write.account.userAccountId
                  : undefined
              }
              onResend={(account) => {
                void runWrite({ kind: "resend", account });
              }}
              label={text("list")}
              text={text}
            />
          </section>
        )}
        <CreateAccountDrawer
          open={drawerOpen}
          title={text("createTitle")}
          subtitle={text("permissionsHint")}
          cancelLabel={text("cancel")}
          submitLabel={text("create")}
          submitting={createBusy === true}
          submitDisabled={
            payload === null || !allowWrite || busy || conflict !== undefined
          }
          onRequestClose={() => {
            exit.requestClose();
          }}
          onSubmit={() => {
            if (payload === null) return;
            void runWrite({ kind: "create", account: payload });
          }}
          returnFocusRef={opener}
        >
          {query.isError ? listError : null}
          <InviteForm
            draft={draft}
            setDraft={setDraft}
            busy={createBusy === true}
            locked={conflict !== undefined}
            text={text}
          />
          {errorBlock(createError)}
          {createConflict ? (
            <AccountConflictReview
              key={`${createConflict.operation.kind}:${createConflict.previousVersion}`}
              kind={createConflict.operation.kind}
              targetEmail={createConflict.operation.account.email}
              previousVersion={createConflict.previousVersion}
              previousAccount={createConflict.previousAccount}
              latestVersion={data?.authorizationVersion}
              latestAccount={latestConflictAccount}
              disabled={!allowWrite || busy}
              busy={busy}
              onContinue={() => {
                void runWrite(createConflict.operation);
              }}
              onCancel={() => {
                setConflict(undefined);
                setCreateError(undefined);
              }}
              text={text}
            />
          ) : null}
        </CreateAccountDrawer>
        {exit.confirmation}
      </div>
    </PageFrame>
  );
}
