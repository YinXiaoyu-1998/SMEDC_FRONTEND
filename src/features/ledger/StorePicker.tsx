import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";

import styles from "./Page.module.css";

interface StorePickerProps {
  stores: readonly string[];
  selected: readonly string[];
  onChange: (names: readonly string[]) => void;
}

export function StorePicker({ stores, selected, onChange }: StorePickerProps) {
  const { t } = useText();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const all = useRef<HTMLInputElement>(null);
  const selectedSet = new Set(selected);
  const term = keyword.trim().toLowerCase();
  const shown = stores.filter((name) => name.toLowerCase().includes(term));
  const shownSelected = shown.filter((name) => selectedSet.has(name)).length;
  const allChecked = shown.length > 0 && shownSelected === shown.length;
  function toggleShown() {
    const next = new Set(selected);
    for (const name of shown) {
      if (allChecked) next.delete(name);
      else next.add(name);
    }
    onChange([...next]);
  }
  const summary =
    selected.length === 1
      ? selected[0]
      : selected.length
        ? formatMessage(t("ledger.picked"), { count: selected.length })
        : t(stores.length ? "ledger.pickStores" : "ledger.noStores");

  useEffect(() => {
    if (all.current)
      all.current.indeterminate = shownSelected > 0 && !allChecked;
  }, [open, shownSelected, allChecked]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  if (
    stores.length === 1 &&
    selected.length === 1 &&
    stores[0] === selected[0]
  ) {
    return (
      <div className={styles.picker}>
        <label htmlFor={id}>{t("ledger.store")}</label>
        <output id={id} className={styles.onlyStore}>
          {stores[0]}
        </output>
      </div>
    );
  }

  return (
    <div
      className={styles.picker}
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
        if (event.key === "Enter" && event.target instanceof HTMLInputElement)
          event.preventDefault();
      }}
    >
      <label htmlFor={id}>{t("ledger.store")}</label>
      <button
        id={id}
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id + "-choices" : undefined}
        disabled={!stores.length}
        onClick={() => {
          setKeyword("");
          setOpen(!open);
        }}
      >
        <span className={styles.storeSummary} title={summary}>
          {summary}
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <div
          id={id + "-choices"}
          className={styles.storeMenu}
          role="group"
          aria-label={t("ledger.store")}
          onMouseDown={(event) => {
            // 先保留焦点，让随后的原生 label 点击完成勾选。
            if (event.target instanceof HTMLLabelElement)
              event.preventDefault();
          }}
        >
          <input
            type="search"
            value={keyword}
            placeholder={t("ledger.searchStores")}
            aria-label={t("ledger.searchStores")}
            onChange={(event) => setKeyword(event.target.value)}
          />
          <label>
            <input
              type="checkbox"
              ref={all}
              checked={allChecked}
              disabled={!shown.length}
              onChange={toggleShown}
            />
            {term
              ? formatMessage(t("ledger.selectMatches"), {
                  count: shown.length,
                })
              : t("ledger.selectAllStores")}
          </label>
          <div className={styles.storeList}>
            {shown.map((name) => (
              <label key={name}>
                <input
                  type="checkbox"
                  checked={selectedSet.has(name)}
                  onChange={(event) =>
                    onChange(
                      event.target.checked
                        ? [...selected, name]
                        : selected.filter((item) => item !== name),
                    )
                  }
                />
                {name}
              </label>
            ))}
            {!shown.length && (
              <p className={styles.muted}>{t("ledger.noMatch")}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
