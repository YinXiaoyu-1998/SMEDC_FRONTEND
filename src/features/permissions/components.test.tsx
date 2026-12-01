import { fireEvent, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { MultiSelect } from "@/features/permissions/components";
import { renderWithText } from "@/test/renderWithText";

function Harness() {
  const [selected, setSelected] = useState<readonly string[]>(["dim-team"]);
  return (
    <MultiSelect
      label="业务条件"
      options={[
        { value: "dim-team", label: "团队" },
        { value: "dim-legacy", label: "历史渠道（已停用）" },
        { value: "dim-unused", label: "停用选项（已停用）", disabled: true },
      ]}
      selected={selected}
      onChange={setSelected}
      optionalLabel="（选填）"
    />
  );
}

describe("permission MultiSelect", () => {
  it("支持键盘展开、方向键移动、Esc 关闭和清空", () => {
    renderWithText(<Harness />);
    const trigger = screen.getByRole("button", { name: "业务条件" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.querySelector('[data-marker="（选填）"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const team = screen.getByRole("checkbox", { name: "团队" });
    const legacy = screen.getByRole("checkbox", {
      name: "历史渠道（已停用）",
    });
    expect(team).toBeChecked();
    expect(team).toHaveFocus();
    expect(legacy).toBeEnabled();
    expect(
      screen.getByRole("checkbox", { name: "停用选项（已停用）" }),
    ).toBeDisabled();

    fireEvent.keyDown(team, { key: "ArrowDown" });
    expect(legacy).toHaveFocus();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "清空业务条件" }));
    expect(screen.getByRole("checkbox", { name: "团队" })).not.toBeChecked();
    expect(
      screen.getByRole("checkbox", { name: "历史渠道（已停用）" }),
    ).not.toBeChecked();
    expect(within(trigger).getByText("无")).toBeInTheDocument();
  });
});
