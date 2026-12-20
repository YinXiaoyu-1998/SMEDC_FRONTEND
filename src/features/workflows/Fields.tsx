import { useId, useState } from "react";

import { Field } from "@/ui/Field";
import { FieldMarker } from "@/ui/FieldMarker";
import type {
  MailConfiguration,
  SourceAccount,
  SourceIdentity,
  WorkflowStore,
} from "@/features/workflows/model";
import { selectVisible } from "@/features/workflows/model";
import {
  storeOptions,
  withMail,
  withSource,
} from "@/features/workflows/formValues";
import { useWorkflowText } from "@/features/workflows/text";

import styles from "@/features/workflows/Page.module.css";

function fieldExtras(props: {
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly required?: boolean | undefined;
  readonly optionalLabel?: string | undefined;
}): {
  hint?: string;
  error?: string;
  required?: boolean;
  optionalLabel?: string;
} {
  return {
    ...(props.hint === undefined ? {} : { hint: props.hint }),
    ...(props.error === undefined ? {} : { error: props.error }),
    ...(props.required === true ? { required: true } : {}),
    ...(props.required === true || props.optionalLabel === undefined
      ? {}
      : { optionalLabel: props.optionalLabel }),
  };
}

export interface TextFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly required?: boolean | undefined;
  readonly optionalLabel?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly maxLength?: number | undefined;
  readonly multiline?: boolean | undefined;
  readonly rows?: number | undefined;
  readonly type?: "text" | "number" | "date" | "password" | undefined;
  readonly min?: number | string | undefined;
  readonly step?: number | undefined;
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  error,
  required,
  optionalLabel,
  disabled = false,
  maxLength,
  multiline = false,
  rows = 4,
  type = "text",
  min,
  step,
}: TextFieldProps) {
  const control = multiline ? (
    <textarea
      value={value}
      rows={rows}
      disabled={disabled}
      {...(maxLength === undefined ? {} : { maxLength })}
      onChange={(event) => onChange(event.target.value)}
    />
  ) : (
    <input
      type={type}
      step={step}
      autoComplete={type === "password" ? "off" : undefined}
      value={value}
      disabled={disabled}
      {...(maxLength === undefined ? {} : { maxLength })}
      {...(min === undefined ? {} : { min })}
      onChange={(event) => onChange(event.target.value)}
    />
  );

  return (
    <Field
      label={label}
      {...fieldExtras({ hint, error, required, optionalLabel })}
    >
      {control}
    </Field>
  );
}

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly group?: string | undefined;
  readonly disabled?: boolean | undefined;
}

export interface SelectFieldProps {
  readonly label: string;
  readonly value: string;
  readonly options: readonly SelectOption[];
  readonly onChange: (value: string) => void;
  readonly placeholder?: string | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly required?: boolean | undefined;
  readonly optionalLabel?: string | undefined;
  readonly disabled?: boolean | undefined;
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  placeholder,
  hint,
  error,
  required,
  optionalLabel,
  disabled = false,
}: SelectFieldProps) {
  return (
    <Field
      label={label}
      {...fieldExtras({ hint, error, required, optionalLabel })}
    >
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        {placeholder === undefined ? null : (
          <option value="">{placeholder}</option>
        )}
        {options.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export interface ChecklistProps {
  readonly legend: string;
  readonly options: readonly SelectOption[];
  readonly selected: readonly string[];
  readonly onChange: (next: string[]) => void;
  readonly required?: boolean | undefined;
  readonly optionalLabel?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly error?: string | undefined;
}

export function Checklist({
  legend,
  options,
  selected,
  onChange,
  required = false,
  optionalLabel,
  disabled = false,
  error,
}: ChecklistProps) {
  const { w } = useWorkflowText();
  const errorId = useId();
  const visible = options.map((option) => option.value);
  const groups: {
    readonly label: string | undefined;
    readonly options: SelectOption[];
  }[] = [];
  for (const option of options) {
    const last = groups.at(-1);
    if (last !== undefined && last.label === option.group)
      last.options.push(option);
    else groups.push({ label: option.group, options: [option] });
  }

  return (
    <fieldset
      className={styles.checkboxList}
      aria-description={required ? w("selectAtLeastOne") : optionalLabel}
      {...(error === undefined ? {} : { "aria-describedby": errorId })}
    >
      <legend>
        {legend}
        <FieldMarker required={required} optionalLabel={optionalLabel} />
      </legend>
      {error === undefined ? null : (
        <p className={styles.fieldError} id={errorId} role="alert">
          {error}
        </p>
      )}
      {groups.map((group, index) => (
        <div
          className={styles.checkGroup}
          role="group"
          aria-label={group.label}
          key={group.label ?? `group-${index}`}
        >
          {group.label === undefined ? null : (
            <p className={styles.checkGroupLabel}>{group.label}</p>
          )}
          {group.options.map((option) => {
            const checked = selected.includes(option.value);
            return (
              <label className={styles.check} key={option.value}>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled || option.disabled === true}
                  onChange={(event) =>
                    onChange(
                      selectVisible(
                        selected,
                        visible,
                        event.target.checked
                          ? [
                              ...selected.filter(
                                (name) => name !== option.value,
                              ),
                              option.value,
                            ]
                          : selected.filter((name) => name !== option.value),
                      ),
                    )
                  }
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      ))}
    </fieldset>
  );
}

export interface StoreChecklistProps {
  readonly legend: string;
  readonly stores: readonly WorkflowStore[];
  readonly selected: readonly string[];
  readonly onChange: (next: string[]) => void;
  readonly required?: boolean | undefined;
  readonly optionalLabel?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly error?: string | undefined;
}

export function StoreChecklist({
  legend,
  stores,
  selected,
  onChange,
  required,
  optionalLabel,
  disabled,
  error,
}: StoreChecklistProps) {
  return (
    <Checklist
      legend={legend}
      options={storeOptions(stores, selected)}
      selected={selected}
      onChange={onChange}
      {...(required === undefined ? {} : { required })}
      {...(optionalLabel === undefined ? {} : { optionalLabel })}
      {...(disabled === undefined ? {} : { disabled })}
      {...(error === undefined ? {} : { error })}
    />
  );
}

export function CheckboxField({
  label,
  checked,
  onChange,
  optionalLabel,
  disabled = false,
}: {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly optionalLabel?: string | undefined;
  readonly disabled?: boolean | undefined;
}) {
  return (
    <label className={styles.check}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{label}</span>
      <FieldMarker optionalLabel={optionalLabel} />
    </label>
  );
}

function parseRecipients(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter((value) => value !== "");
}

function sameStrings(
  left: readonly string[],
  right: readonly string[],
): boolean {
  return (
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  );
}

export interface RecipientsFieldProps {
  readonly value: readonly string[];
  readonly onChange: (next: string[]) => void;
  readonly error?: string | undefined;
  readonly required?: boolean | undefined;
  readonly optionalLabel?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly rows?: number | undefined;
}

/**
 * 收件人按行编辑：本地保留原始文本，避免受控输入把换行吃掉，
 * 每次输入同时把解析后的数组写回草稿。
 */
export function RecipientsField({
  value,
  onChange,
  error,
  required,
  optionalLabel,
  disabled = false,
  rows = 4,
}: RecipientsFieldProps) {
  const { w } = useWorkflowText();
  const [text, setText] = useState(() => value.join("\n"));
  const [lastValue, setLastValue] = useState<readonly string[]>(value);

  // 外部（保存后/冲突重载）改变了收件人时，同步本地文本；输入中的换行不会被吃掉。
  if (!sameStrings(lastValue, value)) {
    setLastValue(value);
    setText(value.join("\n"));
  }

  return (
    <Field
      label={w("recipients")}
      {...fieldExtras({ error, required, optionalLabel })}
    >
      <textarea
        value={text}
        rows={rows}
        disabled={disabled}
        onChange={(event) => {
          const next = event.target.value;
          const parsed = parseRecipients(next);
          setText(next);
          setLastValue(parsed);
          onChange(parsed);
        }}
      />
    </Field>
  );
}

export interface MailFieldsProps {
  readonly mail: MailConfiguration;
  readonly onChange: (next: MailConfiguration) => void;
  readonly errors: {
    readonly recipients?: string | undefined;
    readonly allowedSender?: string | undefined;
  };
  readonly disabled?: boolean | undefined;
}

export function MailFields({
  mail,
  onChange,
  errors,
  disabled = false,
}: MailFieldsProps) {
  const { w } = useWorkflowText();

  return (
    <div className={styles.stack}>
      <CheckboxField
        label={w("mailEnabled")}
        checked={mail.enabled}
        optionalLabel={w("optional")}
        disabled={disabled}
        onChange={(enabled) => onChange(withMail(mail, { enabled }))}
      />
      <RecipientsField
        value={mail.recipients}
        error={errors.recipients}
        required={mail.enabled}
        optionalLabel={w("optional")}
        disabled={disabled}
        onChange={(recipients) => onChange(withMail(mail, { recipients }))}
      />
      <TextField
        label={w("allowedSender")}
        value={mail.allowedSender ?? ""}
        error={errors.allowedSender}
        required={mail.enabled}
        optionalLabel={w("optional")}
        disabled={disabled}
        maxLength={254}
        onChange={(allowedSender) =>
          onChange(withMail(mail, { allowedSender }))
        }
      />
    </div>
  );
}

export interface SourceFieldsProps {
  readonly source: SourceIdentity;
  readonly accounts: readonly SourceAccount[];
  readonly disabled?: boolean | undefined;
  readonly onChange: (next: SourceIdentity) => void;
}

export function SourceFields({
  source,
  accounts,
  disabled = false,
  onChange,
}: SourceFieldsProps) {
  const { w } = useWorkflowText();
  const accountOptions = accounts
    .filter((account) => account.product === source.product)
    .map((account) => ({
      value: account.accountRef,
      label: account.displayName,
    }));
  const preservedAccount =
    source.accountRef !== "" &&
    !accountOptions.some((option) => option.value === source.accountRef)
      ? [
          ...accountOptions,
          { value: source.accountRef, label: source.accountRef },
        ]
      : accountOptions;

  return (
    <div className={styles.stack}>
      {source.product === "meituan_reviews" ? (
        <SelectField
          label={w("channel")}
          value={source.channel}
          options={[
            { value: "meituan", label: w("meituan") },
            { value: "dianping", label: w("dianping") },
          ]}
          required
          disabled={disabled}
          onChange={(value) =>
            onChange(
              withSource(source, {
                channel: value === "dianping" ? "dianping" : "meituan",
              }),
            )
          }
        />
      ) : null}
      <SelectField
        label={w("sourceAccounts")}
        value={source.accountRef}
        options={preservedAccount}
        placeholder={w("choose")}
        required
        disabled={disabled}
        onChange={(accountRef) => onChange(withSource(source, { accountRef }))}
      />
      <TextField
        label={w("sourceStoreName")}
        value={source.sourceStoreName}
        required
        disabled={disabled}
        maxLength={255}
        onChange={(sourceStoreName) =>
          onChange(withSource(source, { sourceStoreName }))
        }
      />
      <TextField
        label={w("sourceStoreId")}
        value={source.sourceStoreId ?? ""}
        optionalLabel={w("optional")}
        disabled={disabled}
        maxLength={255}
        onChange={(sourceStoreId) =>
          onChange(withSource(source, { sourceStoreId }))
        }
      />
    </div>
  );
}
