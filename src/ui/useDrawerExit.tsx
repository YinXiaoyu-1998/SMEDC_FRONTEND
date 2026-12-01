import { useEffect, useRef } from "react";
import { useBlocker } from "react-router";
import { useText } from "@/i18n/useText";
import { ConfirmDialog } from "./ConfirmDialog";
import { useConfirmFlow } from "./useConfirmFlow";

export function useDrawerExit({
  dirty,
  busy,
  onDiscard,
}: {
  dirty: boolean;
  busy: boolean;
  onDiscard: () => void;
}) {
  const { locale } = useText();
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

  const zh = locale === "zh";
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
        title={zh ? "放弃未保存的更改？" : "Discard unsaved changes?"}
        description={
          zh
            ? "离开编辑后，本次未保存的修改将丢失。"
            : "Leaving the editor will discard your unsaved changes."
        }
        cancelLabel={zh ? "保留草稿" : "Keep editing"}
        confirmLabel={zh ? "放弃更改" : "Discard changes"}
      />
    ),
  };
}
