import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";

import { useSession, type Session } from "@/api/session";
import { PageFrame } from "@/app/PageFrame";
import { canReadStoreProfiles } from "@/app/paths";
import { singleEnterpriseKey } from "@/features/singleEnterpriseKey";
import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { DataTable } from "@/ui/DataTable";
import { Field } from "@/ui/Field";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { useConfirmFlow } from "@/ui/useConfirmFlow";

import {
  listReadableEnterprises,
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
  scopeCounts,
  searchStoreProfiles,
} from "./model";
import styles from "./Page.module.css";
import { StoreProfileDrawer } from "./StoreProfileDrawer";

const PAGE_LIMIT = 50;

export function StoreProfilesPage() {
  const { t } = useText();
  const session = useSession().data;

  return (
    <PageFrame
      title={t("pages.storeProfiles.title")}
      subtitle={t("storeProfile.subtitle")}
    >
      {session === undefined || session === null ? (
        <LoadingStatus>{t("storeProfile.loading")}</LoadingStatus>
      ) : canReadStoreProfiles(session) ? (
        <StoreProfileWorkspace
          key={JSON.stringify([
            session.identity.orgId,
            session.identity.userAccountId,
          ])}
          session={session}
        />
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

function StoreProfileWorkspace({ session }: { readonly session: Session }) {
  const { t, locale } = useText();
  const orgId = session.identity.orgId;
  const client = { orgId, csrfToken: session.csrfToken };
  const [chosen, setChosen] = useState("");
  const [search, setSearch] = useState("");
  const [openStoreId, setOpenStoreId] = useState<string | null>(null);
  const [drawerDirty, setDrawerDirty] = useState(false);
  const pendingEnterprise = useRef<string | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const enterprises = useQuery({
    queryKey: [
      "store-profile-enterprises",
      orgId,
      session.identity.userAccountId,
      session.canManageSettings,
    ],
    queryFn: ({ signal }) =>
      listReadableEnterprises(orgId, session.canManageSettings, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const choices: readonly EnterpriseChoice[] = enterprises.data ?? [];
  const enterpriseKey = chosen || singleEnterpriseKey(choices);
  const enterpriseName =
    choices.find((choice) => choice.enterpriseKey === enterpriseKey)
      ?.enterpriseName ?? enterpriseKey;

  const items = useInfiniteQuery({
    queryKey: [
      "store-profiles",
      orgId,
      session.identity.userAccountId,
      enterpriseKey,
    ],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      queryStoreProfiles(
        client,
        {
          enterpriseKey,
          limit: PAGE_LIMIT,
          ...(pageParam === undefined ? {} : { cursor: pageParam }),
        },
        signal,
      ),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled: enterpriseKey !== "",
    retry: false,
    refetchOnWindowFocus: false,
  });
  const loaded: StoreProfileItem[] =
    items.data?.pages.flatMap((page) => page.items) ?? [];
  const visible = searchStoreProfiles(loaded, search);
  const counts = scopeCounts(loaded);
  const openItem =
    openStoreId === null
      ? null
      : (loaded.find((item) => item.storeId === openStoreId) ?? null);

  const switchEnterprise = useConfirmFlow<void, void>({
    prepare: () => undefined,
    submit: () => {
      const next = pendingEnterprise.current;
      pendingEnterprise.current = null;
      setOpenStoreId(null);
      setDrawerDirty(false);
      setSearch("");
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
    setOpenStoreId(null);
    setSearch("");
    setChosen(next);
  };

  const refresh = () => {
    void items.refetch();
  };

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
        <div className={styles.summary}>
          <span className={styles.summaryValue}>
            {formatMessage(t("storeProfile.scope"), {
              readable: counts.readable,
              writable: counts.writable,
            })}
          </span>
          <span className={styles.summaryNote}>
            {t("storeProfile.scopeNote")}
          </span>
        </div>
      </div>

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
            isStoreProfileAccessError(items.error) ? (
              <NoAccess />
            ) : (
              <div className={styles.errorBlock}>
                <p role="alert">{t(storeProfileErrorKey(items.error))}</p>
                <ActionButton
                  label={t("storeProfile.retry")}
                  variant="secondary"
                  busy={items.isFetching}
                  onRun={refresh}
                />
              </div>
            )
          ) : null}
          {!items.isError || loaded.length > 0 ? (
            <DataTable<StoreProfileItem>
              columns={[
                {
                  id: "store",
                  header: t("storeProfile.column.store"),
                  cell: (item) => (
                    <div className={styles.storeCell}>
                      <span className={styles.storeName}>
                        {item.officialName}
                      </span>
                      {item.profile === null ? (
                        <span
                          className={`${styles.badge} ${styles.unfilledBadge}`}
                        >
                          {t("storeProfile.unfilled")}
                        </span>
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
                    <span className={styles.numeric}>
                      {item.profile === null
                        ? "—"
                        : `${formatArea(item.profile.buildingAreaM2)} ${t("storeProfile.unit.area")}`}
                    </span>
                  ),
                },
                {
                  id: "usableArea",
                  header: t("storeProfile.column.usableArea"),
                  align: "end",
                  cell: (item) => (
                    <span className={styles.numeric}>
                      {item.profile === null
                        ? "—"
                        : `${formatArea(item.profile.usableAreaM2)} ${t("storeProfile.unit.area")}`}
                    </span>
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
                  header: t("storeProfile.column.rent"),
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
                    item.attachments.length === 0 ? (
                      <span className={styles.muted}>
                        {t("storeProfile.noAttachments")}
                      </span>
                    ) : (
                      <span className={styles.numeric}>
                        {formatMessage(t("storeProfile.attachmentCount"), {
                          count: item.attachments.length,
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
                        label={t(
                          item.profile === null
                            ? "storeProfile.startFill"
                            : item.canWrite
                              ? "storeProfile.edit"
                              : "storeProfile.view",
                        )}
                        variant="ghost"
                        aria-label={`${t("storeProfile.view")} ${item.officialName}`}
                        onPointerDown={(event) => {
                          opener.current = event.currentTarget;
                        }}
                        onFocus={(event) => {
                          opener.current = event.currentTarget;
                        }}
                        onRun={() => setOpenStoreId(item.storeId)}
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
                search.trim() === ""
                  ? t("storeProfile.emptyEnterprise")
                  : t("storeProfile.noMatch")
              }
            />
          ) : null}
          <div className={styles.tableFoot}>
            {search.trim() !== "" && visible.length === 0 ? (
              <ActionButton
                label={t("storeProfile.clearSearch")}
                variant="secondary"
                onRun={() => setSearch("")}
              />
            ) : (
              <span className={styles.muted}>
                {formatMessage(t("storeProfile.scope"), {
                  readable: counts.readable,
                  writable: counts.writable,
                })}
              </span>
            )}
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

      {openItem !== null ? (
        <StoreProfileDrawer
          key={`${enterpriseKey}:${openItem.storeId}`}
          item={openItem}
          enterpriseKey={enterpriseKey}
          enterpriseName={enterpriseName}
          client={client}
          onClose={() => {
            setOpenStoreId(null);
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
