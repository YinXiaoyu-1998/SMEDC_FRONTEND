import { useEffect, useRef } from "react";
import { useBlocker } from "react-router";
import { useText } from "@/i18n/useText";
import { ConfirmDialog } from "./ConfirmDialog";
import { useConfirmFlow } from "./useConfirmFlow";

export interface DiscardLabels {
  readonly title: string;
  readonly description: string;
  readonly keep: string;
  readonly discard: string;
}

/**
 * 未保存改动的离开保护：拦截站内跳转与关窗前刷新。
 * 抽屉和整页草稿共用；默认文案面向抽屉，整页可通过 labels 覆盖。
 */
export function useDrawerExit({
  dirty,
  busy,
  onDiscard,
  labels,
}: {
  dirty: boolean;
  busy: boolean;
  onDiscard: () => void;
  labels?: DiscardLabels;
}) {
  const { t } = useText();
  const blocker = useBlocker(dirty || busy);
  const afterClose = useRef<(() => void) | undefined>(undefined);
  const flow = useConfirmFlow({
    prepare: () => undefined,
    submit: () => {
      onDiscard();
      afterClose.current?.();
      afterClose.current = undefined;
      if (blocker.state === "blocked") blocker.proceed();
    },
  });
  const { request } = flow;
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (busy) blocker.reset();
    else void request();
  }, [blocker, busy, request]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return {
    requestClose(next?: () => void) {
      if (busy) return;
      if (dirty) {
        afterClose.current = next;
        void request();
      } else {
        onDiscard();
        next?.();
      }
    },
    confirmation: (
      <ConfirmDialog
        flow={{
          ...flow,
          cancel: () => {
            afterClose.current = undefined;
            flow.cancel();
            if (blocker.state === "blocked") blocker.reset();
          },
        }}
        destructive
        title={labels?.title ?? t("permissions.discardTitle")}
        description={labels?.description ?? t("permissions.discardDescription")}
        cancelLabel={labels?.keep ?? t("permissions.discard.keep")}
        confirmLabel={labels?.discard ?? t("permissions.discardChanges")}
      />
    ),
  };
}
