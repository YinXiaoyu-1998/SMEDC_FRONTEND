import {
  type WeComBot,
  type WeComDiscovery,
  type WeComTarget,
  wecomTargetKey,
} from "@/features/workflows/model";

type WorkflowLabel = (key: string) => string;

export function botLabel(bot: WeComBot, bots: readonly WeComBot[]): string {
  return bots.some(
    (other) =>
      other.botId !== bot.botId && other.displayName === bot.displayName,
  )
    ? `${bot.displayName} · ${bot.botId}`
    : bot.displayName;
}

export function savedBotLabel(
  botId: string,
  bots: readonly WeComBot[],
  w: WorkflowLabel,
): string {
  const bot = bots.find((candidate) => candidate.botId === botId);
  return bot === undefined
    ? `${botId} · ${w("wecomCandidateUnavailable")}`
    : botLabel(bot, bots);
}

function targetReference(chatId: string, nearbyIds: readonly string[]): string {
  if (chatId.length <= 16) return chatId;
  const suffix = chatId.slice(-12);
  return nearbyIds.some((other) => other !== chatId && other.endsWith(suffix))
    ? chatId
    : `…${suffix}`;
}

export function targetOptions(
  candidates: readonly WeComBot["targets"][number][],
  selected: readonly WeComTarget[],
  w: WorkflowLabel,
) {
  const options = new Map(
    candidates.map((candidate) => {
      const ambiguous = candidates.filter(
        (other) =>
          other.chatId !== candidate.chatId &&
          other.chatType === candidate.chatType &&
          other.displayName === candidate.displayName,
      );
      const label = `${candidate.displayName} · ${w(candidate.chatType)}`;
      return [
        wecomTargetKey(candidate),
        ambiguous.length > 0
          ? `${label} · ${targetReference(
              candidate.chatId,
              ambiguous.map(({ chatId }) => chatId),
            )}`
          : label,
      ];
    }),
  );
  for (const target of selected) {
    const key = wecomTargetKey(target);
    if (!options.has(key)) {
      options.set(
        key,
        `${targetReference(
          target.chatId,
          selected.map(({ chatId }) => chatId),
        )} · ${w(target.chatType)} · ${w("wecomCandidateUnavailable")}`,
      );
    }
  }
  return options;
}

export function wecomDestinationLabels(
  botId: string | undefined,
  targets: readonly WeComTarget[],
  discovery: WeComDiscovery | null | undefined,
  w: WorkflowLabel,
) {
  const bots = discovery?.bots ?? [];
  const bot = bots.find((candidate) => candidate.botId === botId);
  const options = targetOptions(bot?.targets ?? [], targets, w);
  return {
    wecomBot: botId === undefined ? undefined : savedBotLabel(botId, bots, w),
    wecomTargets: targets.map(
      (target) => options.get(wecomTargetKey(target)) ?? target.chatId,
    ),
  };
}
