import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";

import { WebApiError } from "@/api/client";
import { useSession, type Session } from "@/api/session";
import { PageFrame } from "@/app/PageFrame";
import { canReadStoreProfiles } from "@/app/paths";
import { singleEnterpriseKey } from "@/features/singleEnterpriseKey";
import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { StatusBadge } from "@/ui/StatusBadge";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { DataTable } from "@/ui/DataTable";
import { Field } from "@/ui/Field";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { useConfirmFlow } from "@/ui/useConfirmFlow";

import {
  readContext,
  queryStoreProfiles,
  type EnterpriseChoice,
  type StoreProfileItem,
} from "./api";
import { isStoreProfileAccessError, storeProfileErrorKey } from "./errors";
import {
  formatArea,
  formatFloorCount,
  formatRentAmount,
  locationSummary,
} from "./model";
import styles from "./Page.module.css";
import { StoreProfileDrawer } from "./StoreProfileDrawer";

const PAGE_LIMIT = 50;

export function StoreProfilesPage() {
  const { t } = useText();
  const session = useSession().data;
  const [revision, setRevision] = useState(0);
  const [revoked, setRevoked] = useState(false);

  return (
    <PageFrame
      title={t("pages.storeProfiles.title")}
      subtitle={t("storeProfile.subtitle")}
    >
      {session === undefined || session === null ? (
        <LoadingStatus>{t("storeProfile.loading")}</LoadingStatus>
      ) : canReadStoreProfiles(session) ? (
        revoked ? (
          <div className={styles.workspace}>
            <NoAccess />
            <ActionButton
              label={t("storeProfile.retry")}
              onRun={() => {
                setRevision((v) => v + 1);
                setRevoked(false);
              }}
            />
          </div>
        ) : (
          <StoreProfileWorkspace
            key={JSON.stringify([
              session.identity.orgId,
              session.identity.userAccountId,
              revision,
            ])}
            session={session}
            revision={revision}
            onRevoked={() => setRevoked(true)}
          />
        )
      ) : (
        <NoAccess />
      )}
    </PageFrame>
  );
}

function NoAccess() {
  const { t } = useText();
  return (
    <div className={styles.notice}>
      <p role="status">{t("storeProfile.noPermission")}</p>
    </div>
  );
}

function StoreProfileWorkspace({
  session,
  revision,
  onRevoked,
}: {
  readonly session: Session;
  revision: number;
  onRevoked: () => void;
}) {
  const { t, locale } = useText();
  const orgId = session.identity.orgId;
  const client = { orgId, csrfToken: session.csrfToken };

  const [status, setStatus] = useState<"active" | "historical" | "all">(
    "active",
  );
  const [date, setDate] = useState("");
  const [chosen, setChosen] = useState("");
  const [search, setSearch] = useState("");
  const [openStore, setOpenStore] = useState<StoreProfileItem | null>(null);
  const [drawerDirty, setDrawerDirty] = useState(false);
  const pendingEnterprise = useRef<string | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const enterprises = useQuery({
    queryKey: [
      "store-profile-enterprises",
      orgId,
      session.identity.userAccountId,
      revision,
    ],
    queryFn: async ({ signal }) => {
      try {
        return await readContext(client, signal);
      } catch (error) {
        if (!signal.aborted && isStoreProfileAccessError(error)) onRevoked();
        throw error;
      }
    },
    retry: false,
    gcTime: 0,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
  const choices: readonly EnterpriseChoice[] =
    enterprises.data?.enterprises ?? [];
  const enterpriseKey = choices.some((e) => e.enterpriseKey === chosen)
    ? chosen
    : singleEnterpriseKey(choices);
  const asOf = date || enterprises.data?.businessDate || "";
  const term = search.trim();
  const enterpriseName =
    choices.find((choice) => choice.enterpriseKey === enterpriseKey)
      ?.enterpriseName ?? enterpriseKey;

  const items = useInfiniteQuery({
    queryKey: [
      "store-profiles",
      orgId,
      session.identity.userAccountId,
      enterpriseKey,
      revision,
      term,
      status,
      asOf,
    ],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam, signal }) => {
      try {
        return await queryStoreProfiles(
          client,
          {
            enterpriseKey,
            view: "summary",
            status,
            asOf,
            ...(term ? { search: term } : {}),
            limit: PAGE_LIMIT,
            ...(pageParam === undefined ? {} : { cursor: pageParam }),
          },
          signal,
        );
      } catch (error) {
        if (
          !signal.aborted &&
          (isStoreProfileAccessError(error) ||
            (pageParam !== undefined &&
              error instanceof WebApiError &&
              error.status === 400))
        )
          onRevoked();
        throw error;
      }
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled: enterpriseKey !== "" && asOf !== "",
    retry: false,
    gcTime: 0,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
  const visible = items.data?.pages.flatMap((page) => page.items) ?? [];
  const totals = items.data?.pages[0];
  const clearFilters = () => {
    setSearch("");
    setStatus("active");
    setDate("");
  };
  const switchEnterprise = useConfirmFlow<void, void>({
    prepare: () => undefined,
    submit: () => {
      const next = pendingEnterprise.current;
      pendingEnterprise.current = null;
      setOpenStore(null);
      setDrawerDirty(false);
      clearFilters();
      setChosen(next ?? "");
    },
  });

  const chooseEnterprise = (next: string) => {
    if (next === enterpriseKey) return;
    if (drawerDirty) {
      pendingEnterprise.current = next;
      void switchEnterprise.request();
      return;
    }
    setOpenStore(null);
    clearFilters();
    setChosen(next);
  };

  const refresh = () => {
    void items.refetch();
  };

  const scopeLabel = totals
    ? formatMessage(t("storeProfile.scope"), {
        readable: totals.readableCount,
        writable: totals.writableCount,
      })
    : "";
  const selectedDate =
    asOf !== (totals?.businessDate ?? enterprises.data?.businessDate);
  const rowAction = (item: StoreProfileItem) =>
    t(
      item.canWrite
        ? item.profile
          ? "storeProfile.edit"
          : "storeProfile.startFill"
        : "storeProfile.view",
    );
  return (
    <div className={styles.workspace}>
      <div className={styles.filters}>
        <Field label={t("storeProfile.enterprise")}>
          <select
            value={enterpriseKey}
            disabled={enterprises.isPending}
            onChange={(event) => chooseEnterprise(event.currentTarget.value)}
          >
            <option value="">{t("storeProfile.enterprisePlaceholder")}</option>
            {choices.map((choice) => (
              <option key={choice.enterpriseKey} value={choice.enterpriseKey}>
                {choice.enterpriseName}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("storeProfile.search")}>
          <input
            type="search"
            value={search}
            maxLength={256}
            placeholder={t("storeProfile.searchPlaceholder")}
            disabled={enterpriseKey === ""}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
        </Field>
        <Field label={t("storeProfile.status")}>
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.currentTarget.value as typeof status)
            }
            disabled={!enterpriseKey}
          >
            {(["active", "historical", "all"] as const).map((value) => (
              <option key={value} value={value}>
                {t("storeProfile.status." + value)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("storeProfile.asOf")}>
          <input
            type="date"
            value={asOf}
            min="1000-01-01"
            max="9999-12-31"
            disabled={!enterpriseKey}
            onChange={(e) => setDate(e.currentTarget.value)}
          />
        </Field>
      </div>
      {enterpriseKey && (
        <div className={styles.tableFoot}>
          <div className={styles.summary}>
            {totals && (
              <span className={styles.summaryValue}>
                {scopeLabel} ·{" "}
                {formatMessage(t("storeProfile.matches"), {
                  count: totals.matchedCount,
                })}
              </span>
            )}
            <span className={styles.summaryNote}>
              {t("storeProfile.scopeNote")}
            </span>
          </div>
          {(term || date || status !== "active") && (
            <ActionButton
              label={t("storeProfile.clearSearch")}
              variant="secondary"
              onRun={clearFilters}
            />
          )}
        </div>
      )}

      {enterprises.isPending ? (
        <LoadingStatus>{t("storeProfile.loading")}</LoadingStatus>
      ) : null}
      {enterprises.isError ? (
        <div className={styles.errorBlock}>
          <p role="alert">{t(storeProfileErrorKey(enterprises.error))}</p>
          <ActionButton
            label={t("storeProfile.retry")}
            variant="secondary"
            busy={enterprises.isFetching}
            onRun={() => void enterprises.refetch()}
          />
        </div>
      ) : null}
      {!enterprises.isPending &&
      !enterprises.isError &&
      choices.length === 0 ? (
        <NoAccess />
      ) : null}
      {choices.length > 0 && enterpriseKey === "" ? (
        <p className={styles.muted} role="status">
          {t("storeProfile.chooseEnterprise")}
        </p>
      ) : null}

      {enterpriseKey !== "" ? (
        <>
          {items.isError ? (
            <div className={styles.errorBlock}>
              <p role="alert">{t(storeProfileErrorKey(items.error))}</p>
              <ActionButton
                label={t("storeProfile.retry")}
                variant="secondary"
                busy={items.isFetching}
                onRun={refresh}
              />
            </div>
          ) : null}
          {!items.isError || visible.length > 0 ? (
            <DataTable<StoreProfileItem>
              stackWhenNarrow="wide"
              columns={[
                {
                  id: "store",
                  header: t("storeProfile.column.store"),
                  cell: (item) => (
                    <div className={styles.storeCell}>
                      <span className={styles.storeName}>
                        {item.officialName}
                      </span>
                      {item.historical && (
                        <StatusBadge tone="neutral">
                          {t("storeProfile.status.historical")}
                        </StatusBadge>
                      )}
                      {item.profile === null ? (
                        <StatusBadge tone="warning">
                          {t("storeProfile.unfilled")}
                        </StatusBadge>
                      ) : null}
                    </div>
                  ),
                },
                {
                  id: "location",
                  header: t("storeProfile.column.location"),
                  cell: (item) => {
                    const location = locationSummary(item.profile, locale);
                    return location.region === "" && location.street === "" ? (
                      <span className={styles.muted}>—</span>
                    ) : (
                      <div className={styles.locationCell}>
                        <span>{location.region}</span>
                        {location.street === "" ? null : (
                          <span className={styles.subText}>
                            {location.street}
                          </span>
                        )}
                      </div>
                    );
                  },
                },
                {
                  id: "buildingArea",
                  header: t("storeProfile.column.buildingArea"),
                  align: "end",
                  cell: (item) => (
                    <div className={styles.rentCell}>
                      <span className={styles.numeric}>
                        {item.profile?.buildingAreaM2 == null
                          ? "—"
                          : formatArea(item.profile.buildingAreaM2) +
                            " " +
                            t("storeProfile.unit.area")}
                      </span>
                      {item.buildingAreaEffectiveFrom && (
                        <span className={styles.subText}>
                          {formatMessage(t("storeProfile.rentFrom"), {
                            date: item.buildingAreaEffectiveFrom,
                          })}
                        </span>
                      )}
                    </div>
                  ),
                },
                {
                  id: "usableArea",
                  header: t("storeProfile.column.usableArea"),
                  align: "end",
                  cell: (item) => (
                    <div className={styles.rentCell}>
                      <span className={styles.numeric}>
                        {item.profile?.usableAreaM2 == null
                          ? "—"
                          : formatArea(item.profile.usableAreaM2) +
                            " " +
                            t("storeProfile.unit.area")}
                      </span>
                      {item.usableAreaEffectiveFrom && (
                        <span className={styles.subText}>
                          {formatMessage(t("storeProfile.rentFrom"), {
                            date: item.usableAreaEffectiveFrom,
                          })}
                        </span>
                      )}
                    </div>
                  ),
                },
                {
                  id: "floors",
                  header: t("storeProfile.column.floors"),
                  align: "end",
                  cell: (item) => (
                    <span className={styles.numeric}>
                      {formatFloorCount(item.profile?.floorCount ?? null)}
                    </span>
                  ),
                },
                {
                  id: "rent",
                  header: t(
                    selectedDate
                      ? "storeProfile.rent.asOf"
                      : "storeProfile.column.rent",
                  ),
                  align: "end",
                  cell: (item) =>
                    item.currentRent === null ? (
                      <span className={styles.muted}>—</span>
                    ) : (
                      <div className={styles.rentCell}>
                        <span className={styles.rentValue}>
                          {`${formatRentAmount(item.currentRent.rentPerSqmDay)} ${t("storeProfile.unit.rent")}`}
                        </span>
                        <span className={styles.subText}>
                          {formatMessage(t("storeProfile.rentFrom"), {
                            date: item.currentRent.effectiveFrom,
                          })}
                        </span>
                      </div>
                    ),
                },
                {
                  id: "attachments",
                  header: t("storeProfile.column.attachments"),
                  align: "end",
                  cell: (item) =>
                    item.attachmentCount === 0 ? (
                      <span className={styles.muted}>
                        {t("storeProfile.noAttachments")}
                      </span>
                    ) : (
                      <span className={styles.numeric}>
                        {formatMessage(t("storeProfile.attachmentCount"), {
                          count: item.attachmentCount,
                        })}
                      </span>
                    ),
                },
                {
                  id: "actions",
                  header: t("storeProfile.column.actions"),
                  align: "end",
                  cell: (item) => (
                    <div className={styles.rowActions}>
                      <ActionButton
                        label={rowAction(item)}
                        variant="ghost"
                        className={styles.storeAction}
                        aria-label={`${rowAction(item)} ${item.officialName}`}
                        onPointerDown={(event) => {
                          opener.current = event.currentTarget;
                        }}
                        onFocus={(event) => {
                          opener.current = event.currentTarget;
                        }}
                        onRun={() => setOpenStore(item)}
                      />
                    </div>
                  ),
                },
              ]}
              rows={visible}
              getRowId={(item) => item.storeId}
              label={t("pages.storeProfiles.title")}
              loading={items.isPending}
              loadingLabel={t("storeProfile.loading")}
              emptyLabel={
                !term && status === "active"
                  ? t("storeProfile.emptyEnterprise")
                  : t("storeProfile.noMatch")
              }
            />
          ) : null}
          <div className={styles.tableFoot}>
            <span className={styles.muted}>{scopeLabel}</span>
            {items.hasNextPage ? (
              <ActionButton
                label={t("storeProfile.loadMore")}
                variant="secondary"
                busy={items.isFetchingNextPage}
                onRun={() => void items.fetchNextPage()}
              />
            ) : null}
          </div>
        </>
      ) : null}

      {openStore !== null ? (
        <StoreProfileDrawer
          key={`${enterpriseKey}:${openStore.storeId}`}
          item={openStore}
          asOf={asOf}
          onRevoked={onRevoked}
          enterpriseKey={enterpriseKey}
          enterpriseName={enterpriseName}
          client={client}
          onClose={() => {
            setOpenStore(null);
            setDrawerDirty(false);
          }}
          onDirtyChange={setDrawerDirty}
          onSaved={refresh}
          returnFocusRef={opener}
        />
      ) : null}

      <ConfirmDialog
        flow={switchEnterprise}
        title={t("permissions.discardTitle")}
        description={t("permissions.discardDescription")}
        destructive
        confirmLabel={t("permissions.discardChanges")}
        cancelLabel={t("permissions.discard.keep")}
      />
    </div>
  );
}
