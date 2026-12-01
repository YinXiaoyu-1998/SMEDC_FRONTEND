import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";

import { useText } from "@/i18n/useText";
import { AdminIcon } from "@/ui/AdminIcon";
import { ActionButton } from "@/ui/ActionButton";
import { Field } from "@/ui/Field";
import { FieldMarker } from "@/ui/FieldMarker";

import styles from "./Permissions.module.css";
import { usePermissionsScope } from "./scope";
import type { DraftSave } from "./useDraftSave";

export interface LevelOption {
  readonly value: number | null;
  readonly label: string;
}

interface LevelSelectProps {
  readonly value: number | null;
  readonly onChange: (next: number | null) => void;
  readonly disabled?: boolean;
  readonly id?: string;
}

export function LevelSelect({
  value,
  onChange,
  disabled = false,
  id,
}: LevelSelectProps) {
  const { t } = useText();
  return (
    <select
      id={id}
      value={value === null ? "" : String(value)}
      disabled={disabled}
      onChange={(event) => {
        onChange(event.target.value === "" ? null : Number(event.target.value));
      }}
    >
      <option value="">{t("permissions.unset")}</option>
      {[0, 1, 2, 3].map((level) => (
        <option key={level} value={String(level)}>
          {level}
        </option>
      ))}
    </select>
  );
}

export interface ChecklistOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

interface ChecklistProps {
  readonly legend: string;
  readonly options: readonly ChecklistOption[];
  readonly selected: readonly string[];
  readonly onChange: (next: string[]) => void;
  readonly required?: boolean;
  readonly optionalLabel?: string;
  readonly disabled?: boolean;
}

export function Checklist({
  legend,
  options,
  selected,
  onChange,
  required = false,
  optionalLabel,
  disabled = false,
}: ChecklistProps) {
  const { t } = useText();
  const toggle = (value: string, checked: boolean) => {
    onChange(
      checked
        ? [...selected, value]
        : selected.filter((item) => item !== value),
    );
  };

  return (
    <fieldset
      className={styles.fieldset}
      aria-description={
        required ? t("permissions.selectAtLeastOne") : optionalLabel
      }
      disabled={disabled}
    >
      <legend>
        {legend}
        <FieldMarker required={required} optionalLabel={optionalLabel} />
      </legend>
      {options.length === 0 ? (
        <p className={styles.hint}>{t("permissions.empty")}</p>
      ) : (
        options.map((option) => (
          <label className={styles.check} key={option.value}>
            <input
              type="checkbox"
              value={option.value}
              checked={selected.includes(option.value)}
              disabled={option.disabled === true}
              onChange={(event) => {
                toggle(option.value, event.target.checked);
              }}
            />
            <span>{option.label}</span>
          </label>
        ))
      )}
    </fieldset>
  );
}

interface MultiSelectProps {
  readonly label: string;
  readonly hint?: string;
  readonly options: readonly ChecklistOption[];
  readonly selected: readonly string[];
  readonly onChange: (next: string[]) => void;
  readonly optionalLabel?: string;
  readonly disabled?: boolean;
}

/**
 * 可清空的多选下拉：按钮负责开合，面板内保持原生复选框语义。
 * 选中项即使来自已停用目录也会保留并显示；清空会连同历史选项一起移除。
 */
export function MultiSelect({
  label,
  hint,
  options,
  selected,
  onChange,
  optionalLabel,
  disabled = false,
}: MultiSelectProps) {
  const { t } = useText();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const optionRefs = useRef<(HTMLInputElement | null)[]>([]);
  const baseId = useId();
  const labelId = `${baseId}-label`;
  const summaryId = `${baseId}-summary`;
  const menuId = `${baseId}-menu`;

  useEffect(() => {
    if (!open) return;
    const closeOnOutside = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    };
    window.addEventListener("keydown", closeOnEscape, true);
    return () => window.removeEventListener("keydown", closeOnEscape, true);
  }, [open]);

  useEffect(() => {
    if (open)
      optionRefs.current.find((input) => input && !input.disabled)?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const toggle = (value: string, checked: boolean) => {
    onChange(
      checked
        ? [...selected, value]
        : selected.filter((item) => item !== value),
    );
  };

  const selectedLabels = options
    .filter((option) => selected.includes(option.value))
    .map((option) => option.label);
  const summary =
    selectedLabels.length === 0
      ? t("permissions.none")
      : selectedLabels.join("、");

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    const inputs = optionRefs.current.filter(
      (input): input is HTMLInputElement => input !== null && !input.disabled,
    );
    if (inputs.length === 0) return;
    const index = inputs.indexOf(event.target);
    if (index === -1) return;
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") {
      nextIndex = (index + 1) % inputs.length;
    } else if (event.key === "ArrowUp") {
      nextIndex = (index - 1 + inputs.length) % inputs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = inputs.length - 1;
    }
    if (nextIndex !== null) {
      event.preventDefault();
      inputs[nextIndex]?.focus();
    }
  };

  return (
    <div
      className={styles.multiSelect}
      ref={rootRef}
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
    >
      <span className={styles.multiSelectLabel} id={labelId}>
        {label}
        <FieldMarker optionalLabel={optionalLabel} />
      </span>
      {hint && (
        <p className={styles.hint} id={baseId + "-hint"}>
          {hint}
        </p>
      )}
      <button
        ref={triggerRef}
        type="button"
        className={styles.multiSelectTrigger}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-labelledby={labelId}
        aria-describedby={[summaryId, hint && baseId + "-hint"]
          .filter(Boolean)
          .join(" ")}
        disabled={disabled}
        onClick={() => {
          setOpen((current) => !current);
        }}
        onKeyDown={(event) => {
          if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className={styles.multiSelectSummary} id={summaryId}>
          {summary}
        </span>
        <span className={styles.multiSelectChevron} aria-hidden="true">
          <AdminIcon name="chevron" />
        </span>
      </button>
      {open ? (
        <div
          className={styles.multiSelectMenu}
          id={menuId}
          role="group"
          aria-labelledby={labelId}
          onKeyDownCapture={handleMenuKeyDown}
        >
          <div className={styles.multiSelectOptions}>
            {options.length === 0 ? (
              <p className={styles.hint}>{t("permissions.empty")}</p>
            ) : (
              options.map((option, index) => (
                <label className={styles.check} key={option.value}>
                  <input
                    ref={(input) => {
                      optionRefs.current[index] = input;
                    }}
                    type="checkbox"
                    value={option.value}
                    checked={selected.includes(option.value)}
                    disabled={option.disabled === true}
                    onChange={(event) => {
                      toggle(option.value, event.target.checked);
                    }}
                  />
                  <span>{option.label}</span>
                </label>
              ))
            )}
          </div>
          <div className={styles.multiSelectActions}>
            <button
              type="button"
              className={styles.multiSelectAction}
              disabled={selected.length === 0}
              onClick={() => {
                onChange([]);
              }}
            >
              {t("permissions.clearConditions")}
            </button>
            <button
              type="button"
              className={styles.multiSelectAction}
              onClick={close}
            >
              {t("permissions.done")}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

interface NameFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (next: string) => void;
  readonly hint?: string;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly maxLength?: number;
}

export function NameField({
  label,
  value,
  onChange,
  hint,
  required = false,
  disabled = false,
  maxLength = 255,
}: NameFieldProps) {
  return (
    <Field
      label={label}
      {...(hint === undefined ? {} : { hint })}
      required={required}
    >
      <input
        type="text"
        maxLength={maxLength}
        value={value}
        disabled={disabled}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </Field>
  );
}

interface SearchInputProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (next: string) => void;
  readonly placeholder?: string;
}

export function SearchInput({
  label,
  value,
  onChange,
  placeholder,
}: SearchInputProps) {
  return (
    <label className={styles.searchField}>
      <AdminIcon name="search" />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder ?? label}
        value={value}
        maxLength={256}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

interface DraftFeedbackProps {
  readonly save: Pick<
    DraftSave<unknown>,
    "errorMessage" | "savedNotice" | "validationError" | "isDirty"
  >;
}

export function DraftFeedback({ save }: DraftFeedbackProps) {
  return (
    <div className={styles.feedback}>
      {save.validationError !== null && save.isDirty ? (
        <p className={styles.error} role="status">
          {save.validationError}
        </p>
      ) : null}
      {save.errorMessage !== null ? (
        <p className={styles.error} role="alert">
          {save.errorMessage}
        </p>
      ) : null}
      {save.savedNotice !== null ? (
        <p className={styles.status} role="status">
          {save.savedNotice}
        </p>
      ) : null}
    </div>
  );
}

export function SaveButton<Draft>({
  save,
  label,
  disabled = false,
  disabledReason,
}: {
  readonly save: DraftSave<Draft>;
  readonly label?: string;
  readonly disabled?: boolean;
  readonly disabledReason?: string;
}) {
  const { t } = useText();
  const scope = usePermissionsScope();
  const reason = disabledReason ?? save.disabledReason;
  return (
    <ActionButton
      label={label ?? t("permissions.save")}
      busy={save.saving}
      disabled={disabled || scope.busy || !save.canSave}
      {...(reason === undefined ? {} : { disabledReason: reason })}
      onRun={save.requestSave}
    />
  );
}

export function SectionNote({ children }: { readonly children: ReactNode }) {
  return <p className={styles.sectionNote}>{children}</p>;
}
