import { useState } from "react";
import type { FormEvent } from "react";

import { useSession } from "@/api/session";
import { PageFrame } from "@/app/PageFrame";
import { shelfLifeErrorKey } from "@/features/shelf-life/errors";
import {
  SHELF_LIFE_NAME_MAX,
  SHELF_LIFE_VALUE_MAX,
  type ConflictEntry,
  type ShelfLifeAddition,
  type ShelfLifeChange,
  type ShelfLifeItem,
} from "@/features/shelf-life/draft";
import { useShelfLifeWorkspace } from "@/features/shelf-life/useShelfLifeWorkspace";
import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { AdminIcon } from "@/ui/AdminIcon";
import { Button } from "@/ui/Button";
import { ConflictPanel } from "@/ui/ConflictPanel";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { DataTable } from "@/ui/DataTable";
import { Field } from "@/ui/Field";
import { PageSection } from "@/ui/PageSection";

import styles from "./Page.module.css";

export function ShelfLifePage() {
  const identity = useSession().data?.identity;
  return identity ? (
    <CatalogEditor
      key={JSON.stringify([identity.orgId, identity.userAccountId])}
      organization={identity.organizationName}
    />
  ) : null;
}

function CatalogEditor({ organization }: { readonly organization: string }) {
  const { t } = useText();
  const workspace = useShelfLifeWorkspace();
  const paged = workspace.page > 1 || workspace.nextCursor !== null;
  const showSearch =
    paged ||
    workspace.items.length > 0 ||
    workspace.searchInput !== "" ||
    workspace.query !== "";
  const showDraft =
    workspace.hasChanges ||
    workspace.saveResult !== null ||
    workspace.notice !== null;

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    workspace.submitSearch();
  };

  return (
    <PageFrame
      title={t("pages.shelfLife.title")}
      actions={
        workspace.canManage ? (
          <ActionButton
            label={t("shelfLife.add.action")}
            icon={<AdminIcon name="plus" />}
            disabled={workspace.locked}
            onRun={workspace.addRow}
          />
        ) : undefined
      }
      subtitle={formatMessage(t("shelfLife.scope"), { org: organization })}
    >
      <div className={styles.stack}>
        {workspace.canManage && workspace.draft.additions.length > 0 ? (
          <AdditionsSection workspace={workspace} />
        ) : null}
        <PageSection
          title={t("shelfLife.list.title")}
          {...(workspace.listLoading || workspace.listError !== null || !paged
            ? {}
            : {
                description: formatMessage(t("shelfLife.list.description"), {
                  count: workspace.items.length,
                }),
              })}
        >
          {showSearch && (
            <form
              className={styles.search}
              role="search"
              aria-label={t("shelfLife.filters.title")}
              onSubmit={handleSearch}
              noValidate
            >
              <Field label={t("shelfLife.search.label")} hideLabel>
                <input
                  value={workspace.searchInput}
                  onChange={(event) =>
                    workspace.setSearchInput(event.currentTarget.value)
                  }
                  placeholder={t("shelfLife.search.placeholder")}
                  maxLength={SHELF_LIFE_NAME_MAX}
                  autoComplete="off"
                />
              </Field>
              <div className={styles.searchActions}>
                <Button
                  type="submit"
                  variant="secondary"
                  busy={workspace.listFetching}
                >
                  {workspace.listFetching ? null : <AdminIcon name="search" />}
                  {t("shelfLife.search.action")}
                </Button>
                {workspace.query === "" &&
                workspace.searchInput === "" ? null : (
                  <Button variant="ghost" onClick={workspace.clearSearch}>
                    {t("shelfLife.search.clear")}
                  </Button>
                )}
              </div>
            </form>
          )}
          {workspace.hasChanges && showSearch ? (
            <p className={styles.hint}>{t("shelfLife.draft.kept")}</p>
          ) : null}
          {workspace.listError !== null ? (
            <div className={styles.errorBlock} role="alert">
              <p>{t("shelfLife.loadFailed")}</p>
              <p>{t(shelfLifeErrorKey(workspace.listError))}</p>
              <ActionButton
                label={t("shelfLife.retry")}
                variant="secondary"
                busy={workspace.listFetching}
                onRun={workspace.retryList}
              />
            </div>
          ) : !workspace.listLoading &&
            !paged &&
            workspace.items.length === 0 ? (
            <p role="status" className={styles.muted}>
              {t(workspace.query ? "shelfLife.emptySearch" : "shelfLife.empty")}
            </p>
          ) : (
            <DataTable
              stackWhenNarrow
              label={t("shelfLife.list.title")}
              loading={workspace.listLoading}
              loadingLabel={t("shelfLife.loading")}
              emptyLabel={t("shelfLife.emptyPage")}
              rows={workspace.items}
              getRowId={(row) => row.itemName}
              columns={buildListColumns(workspace, t)}
              {...(paged
                ? {
                    pagination: {
                      previousCursor:
                        workspace.page > 1 ? String(workspace.page - 1) : null,
                      nextCursor: workspace.nextCursor,
                      onPrevious: workspace.goPrevious,
                      onNext: workspace.goNext,
                      summary: formatMessage(t("shelfLife.page"), {
                        page: workspace.page,
                      }),
                    },
                  }
                : {})}
            />
          )}
          {workspace.listError === null && !workspace.listLoading ? (
            workspace.canManage ? null : (
              <p className={styles.hint}>{t("shelfLife.list.readOnly")}</p>
            )
          ) : null}
        </PageSection>

        {showDraft ? <DraftSection workspace={workspace} /> : null}
      </div>

      <ConfirmDialog
        flow={workspace.deleteFlow}
        title={t("shelfLife.delete.title")}
        destructive
        confirmLabel={t("shelfLife.delete.confirm")}
        cancelLabel={t("shelfLife.delete.cancel")}
        error={null}
      >
        {workspace.deleteFlow.prepared === null ? null : (
          <>
            <p>
              {formatMessage(t("shelfLife.delete.description"), {
                item: workspace.deleteFlow.prepared.itemName,
              })}
            </p>
            {workspace.draft.edits.has(
              workspace.deleteFlow.prepared.itemName,
            ) && <p>{t("shelfLife.delete.discardsEdit")}</p>}
          </>
        )}
      </ConfirmDialog>
      {workspace.exitConfirmation}
    </PageFrame>
  );
}

type Workspace = ReturnType<typeof useShelfLifeWorkspace>;

function buildListColumns(workspace: Workspace, t: (key: string) => string) {
  const columns = [
    {
      id: "item",
      header: t("shelfLife.column.item"),
      cell: (row: ShelfLifeItem) => {
        const deleted = workspace.draft.deletions.has(row.itemName);
        return (
          <div className={styles.itemCell}>
            <span>{row.itemName}</span>
            {deleted ? (
              <span className={`${styles.badge} ${styles.pendingBadge}`}>
                {t("shelfLife.pendingDelete")}
              </span>
            ) : null}
          </div>
        );
      },
    },
    {
      id: "shelfLife",
      header: t("shelfLife.column.shelfLife"),
      cell: (row: ShelfLifeItem) => {
        const edit = workspace.draft.edits.get(row.itemName);
        const deleted = workspace.draft.deletions.has(row.itemName);
        const value = edit?.shelfLife ?? row.shelfLife;
        if (!workspace.canManage || deleted) {
          return <span className={styles.valueText}>{row.shelfLife}</span>;
        }

        const issue = workspace.validation.editIssues.get(row.itemName);
        return (
          <Field
            label={formatMessage(t("shelfLife.editLabel"), {
              item: row.itemName,
            })}
            hideLabel
            {...(issue === undefined ? {} : { error: t(issue) })}
          >
            <input
              className={edit ? styles.changed : undefined}
              value={value}
              maxLength={SHELF_LIFE_VALUE_MAX}
              disabled={workspace.locked}
              onChange={(event) =>
                workspace.edit(
                  row.itemName,
                  edit?.expected ?? row.shelfLife,
                  event.currentTarget.value,
                )
              }
            />
          </Field>
        );
      },
    },
  ];

  if (!workspace.canManage) return columns;

  return [
    ...columns,
    {
      id: "actions",
      header: t("shelfLife.column.actions"),
      cell: (row: ShelfLifeItem) => {
        const deleted = workspace.draft.deletions.has(row.itemName);
        // 同一个按钮在删除与撤销之间切换，确认框关闭后焦点能回到原位置
        return (
          <div className={styles.rowActions}>
            <ActionButton
              label={t(deleted ? "shelfLife.undoDelete" : "shelfLife.delete")}
              variant={deleted ? "secondary" : "danger"}
              aria-label={formatMessage(
                t(
                  deleted
                    ? "shelfLife.undoDeleteLabel"
                    : "shelfLife.deleteLabel",
                ),
                { item: row.itemName },
              )}
              disabled={workspace.locked}
              onRun={
                deleted
                  ? () => workspace.undoDelete(row.itemName)
                  : () => workspace.requestDelete(row)
              }
            />
            {workspace.draft.edits.has(row.itemName) && (
              <ActionButton
                label={t("shelfLife.draft.undo")}
                aria-label={formatMessage(t("shelfLife.undoEditLabel"), {
                  item: row.itemName,
                })}
                variant="ghost"
                disabled={workspace.locked}
                onRun={() => workspace.undoEdit(row.itemName)}
              />
            )}
          </div>
        );
      },
    },
  ];
}

function AdditionsSection({ workspace }: { readonly workspace: Workspace }) {
  const { t } = useText();
  const additions = workspace.draft.additions;
  const [visited, setVisited] = useState<ReadonlySet<string>>(() => new Set());
  const markVisited = (key: string) =>
    setVisited((previous) => new Set(previous).add(key));
  const indexOf = new Map(
    additions.map((addition, index) => [addition.id, index + 1] as const),
  );

  const columns = [
    {
      id: "itemName",
      header: t("shelfLife.column.item"),
      cell: (row: ShelfLifeAddition) => {
        const index = indexOf.get(row.id) ?? 0;
        const issue = workspace.validation.additionIssues.get(row.id);
        return (
          <Field
            label={formatMessage(t("shelfLife.add.nameLabel"), { index })}
            hideLabel
            {...(issue?.name === undefined ||
            (!row.itemName && !visited.has(row.id))
              ? {}
              : { error: t(issue.name) })}
          >
            <input
              autoFocus={index === additions.length}
              onBlur={() => markVisited(row.id)}
              placeholder={t("shelfLife.column.item")}
              value={row.itemName}
              maxLength={SHELF_LIFE_NAME_MAX}
              disabled={workspace.locked}
              onChange={(event) =>
                workspace.updateAddition(row.id, {
                  itemName: event.currentTarget.value,
                })
              }
            />
          </Field>
        );
      },
    },
    {
      id: "shelfLife",
      header: t("shelfLife.column.shelfLife"),
      cell: (row: ShelfLifeAddition) => {
        const index = indexOf.get(row.id) ?? 0;
        const issue = workspace.validation.additionIssues.get(row.id);
        return (
          <Field
            label={formatMessage(t("shelfLife.add.valueLabel"), { index })}
            hideLabel
            {...(issue?.shelfLife === undefined ||
            (!row.shelfLife && !visited.has(row.id + "-life"))
              ? {}
              : { error: t(issue.shelfLife) })}
          >
            <input
              onBlur={() => markVisited(row.id + "-life")}
              placeholder={t("shelfLife.example")}
              value={row.shelfLife}
              maxLength={SHELF_LIFE_VALUE_MAX}
              disabled={workspace.locked}
              onChange={(event) =>
                workspace.updateAddition(row.id, {
                  shelfLife: event.currentTarget.value,
                })
              }
            />
          </Field>
        );
      },
    },
    {
      id: "actions",
      header: t("shelfLife.column.actions"),
      cell: (row: ShelfLifeAddition) => {
        const index = indexOf.get(row.id) ?? 0;
        const label = formatMessage(t("shelfLife.add.removeLabel"), { index });
        return (
          <div className={styles.rowActions}>
            <ActionButton
              label={t("shelfLife.add.remove")}
              aria-label={label}
              variant="secondary"
              disabled={workspace.locked}
              onRun={() => workspace.removeAddition(row.id)}
            />
          </div>
        );
      },
    },
  ];

  return (
    <PageSection
      title={t("shelfLife.add.title")}
      description={t("shelfLife.add.description")}
    >
      <DataTable
        stackWhenNarrow
        label={t("shelfLife.add.title")}
        rows={additions}
        getRowId={(row) => row.id}
        columns={columns}
      />
    </PageSection>
  );
}

function DraftSection({ workspace }: { readonly workspace: Workspace }) {
  const { t } = useText();
  const result = workspace.saveResult;
  const reviewDraft =
    workspace.hasChanges &&
    workspace.conflict === null &&
    !workspace.checkFailed &&
    !workspace.conflictChecking;
  const valuesMatch =
    workspace.unconfirmed &&
    workspace.conflict?.entries.every(
      (entry) => entry.serverValue === entry.draftValue,
    );
  // 当前页已显示字段错误时不再在清单里重复一遍
  const namesOnPage = new Set(workspace.items.map((item) => item.itemName));

  return (
    <PageSection
      className={styles.dock!}
      actions={
        <div className={styles.actions}>
          {workspace.hasChanges && workspace.canManage && !valuesMatch && (
            <ActionButton
              label={t("shelfLife.save")}
              busy={workspace.saving}
              disabled={!workspace.canSave}
              {...(workspace.saveDisabledReason === null
                ? {}
                : { disabledReason: t(workspace.saveDisabledReason) })}
              onRun={workspace.save}
            />
          )}
          {workspace.hasChanges && (
            <ActionButton
              label={t("shelfLife.cancel")}
              variant="secondary"
              disabled={workspace.saving}
              onRun={workspace.requestCancel}
            />
          )}
          {(result || workspace.notice) && (
            <ActionButton
              label={t("shelfLife.dismiss")}
              variant="ghost"
              onRun={workspace.dismissNotice}
            />
          )}
        </div>
      }
      title={t(
        result
          ? "shelfLife.savedTitle"
          : workspace.hasChanges
            ? "shelfLife.draft.title"
            : "shelfLife.reloadedTitle",
      )}
      {...(workspace.hasChanges
        ? {
            description: formatMessage(t("shelfLife.draft.summary"), {
              added: workspace.counts.added,
              updated: workspace.counts.updated,
              removed: workspace.counts.removed,
            }),
          }
        : {})}
    >
      {reviewDraft ? (
        <details>
          <summary>{t("shelfLife.review")}</summary>
          <ul className={styles.changeList}>
            {workspace.changes.map((change, index) => (
              <li
                className={styles.changeItem}
                key={`${index}:${change.expected === null ? "insert" : change.shelfLife === null ? "delete" : "update"}:${change.itemName}`}
              >
                <div className={styles.changeText}>
                  <span>{describeChange(t, change)}</span>
                  {change.expected === null ||
                  change.shelfLife === null ||
                  namesOnPage.has(change.itemName)
                    ? null
                    : editIssue(t, workspace, change)}
                </div>
                <ActionButton
                  label={t("shelfLife.draft.undo")}
                  variant="ghost"
                  disabled={workspace.locked}
                  onRun={() => workspace.undoChange(change)}
                />
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {reviewDraft && workspace.canManage && (
        <p className={styles.note}>{t("shelfLife.history.note")}</p>
      )}

      {workspace.saveDisabledReason === "shelfLife.save.disabled.invalid" && (
        <p className={styles.error}>{t(workspace.saveDisabledReason)}</p>
      )}
      {workspace.validation.tooLarge && !workspace.validation.tooMany && (
        <p className={styles.error} role="alert">
          {t("shelfLife.save.disabled.tooLarge")}
        </p>
      )}
      {workspace.validation.tooMany ? (
        <p className={styles.error} role="alert">
          {t("shelfLife.save.disabled.tooMany")}
        </p>
      ) : null}
      {workspace.notice === null ? null : (
        <p className={styles.notice} role="status">
          {t(workspace.notice)}
        </p>
      )}
      {workspace.saveErrorKey === null ? null : (
        <p className={styles.error} role="alert">
          {t(workspace.saveErrorKey)}
        </p>
      )}
      {workspace.checkFailed && (
        <div className={styles.errorBlock} role="alert">
          <p>{t("shelfLife.checkFailed")}</p>
          <ActionButton
            variant="secondary"
            label={t("shelfLife.checkAgain")}
            onRun={workspace.retryCheck}
          />
        </div>
      )}
      {workspace.conflictChecking ? (
        <p className={styles.notice} role="status">
          {t("shelfLife.conflict.checking")}
        </p>
      ) : null}

      {result === null ? null : (
        <div className={styles.result} role="status">
          <p>
            {formatMessage(t("shelfLife.saved"), {
              inserted: result.inserted,
              updated: result.updated,
              deleted: result.deleted,
              unchanged: result.unchanged,
            })}
          </p>
          <p>
            {formatMessage(t("shelfLife.savedHistory"), {
              rows: result.updatedRows,
              partitions: result.affectedPartitions,
            })}
          </p>
        </div>
      )}

      {workspace.conflict === null ? null : valuesMatch ? (
        <div className={styles.actions}>
          <p role="status">{t("shelfLife.matches")}</p>
          <ActionButton
            label={t("shelfLife.acceptValues")}
            onRun={workspace.reloadConflict}
          />
        </div>
      ) : (
        <div className={styles.conflict}>
          <ConflictPanel
            {...(workspace.unconfirmed
              ? {
                  title: t("shelfLife.unconfirmed"),
                  description: t("shelfLife.unconfirmedDetail"),
                }
              : { description: t("shelfLife.conflict.description") })}
            fields={workspace.conflict.entries.map((entry) => ({
              key: entry.itemName,
              label: entry.itemName,
              serverValue:
                entry.serverValue === null
                  ? t("shelfLife.conflict.missing")
                  : entry.serverValue,
              draftValue: describeConflictDraft(t, entry),
            }))}
            onReload={workspace.reloadConflict}
            onResubmit={workspace.resubmitConflict}
            reloading={workspace.reloading}
            resubmitting={workspace.resubmitting}
            disabled={
              !workspace.canManage ||
              workspace.saving ||
              workspace.conflictChecking
            }
          />
        </div>
      )}
    </PageSection>
  );
}

function describeChange(t: (key: string) => string, change: ShelfLifeChange) {
  if (change.expected === null) {
    return formatMessage(t("shelfLife.draft.insert"), {
      item: change.itemName,
      to: change.shelfLife ?? "",
    });
  }
  if (change.shelfLife === null) {
    return formatMessage(t("shelfLife.draft.delete"), {
      item: change.itemName,
      from: change.expected,
    });
  }
  return formatMessage(t("shelfLife.draft.update"), {
    item: change.itemName,
    from: change.expected,
    to: change.shelfLife,
  });
}

function editIssue(
  t: (key: string) => string,
  workspace: Workspace,
  change: ShelfLifeChange,
) {
  const issue = workspace.validation.editIssues.get(change.itemName);
  return issue === undefined ? null : (
    <span className={styles.issue}>{t(issue)}</span>
  );
}

function describeConflictDraft(
  t: (key: string) => string,
  entry: ConflictEntry,
) {
  if (entry.kind === "delete") {
    return formatMessage(t("shelfLife.conflict.delete"), {
      from: entry.expected ?? "",
    });
  }
  return formatMessage(
    t(
      entry.kind === "insert"
        ? "shelfLife.conflict.insert"
        : "shelfLife.conflict.update",
    ),
    { to: entry.draftValue ?? "" },
  );
}
