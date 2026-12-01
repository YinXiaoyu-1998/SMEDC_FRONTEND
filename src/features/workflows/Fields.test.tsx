import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Checklist, TextField } from "@/features/workflows/Fields";
import { renderWithText } from "@/test/renderWithText";

describe("workflow form fields", () => {
  it("用红色星号标必填、用选填标记标可选，且不改变可访问名称", () => {
    renderWithText(
      <>
        <TextField
          label="允许的发件邮箱"
          value=""
          required
          onChange={() => {}}
        />
        <TextField
          label="来源集团名称"
          value=""
          optionalLabel="（选填）"
          onChange={() => {}}
        />
        <Checklist
          legend="处理门店"
          options={[{ value: "store-a", label: "门店A" }]}
          selected={[]}
          required
          onChange={() => {}}
        />
      </>,
    );

    expect(
      screen.getByRole("textbox", { name: "允许的发件邮箱" }),
    ).toBeRequired();
    expect(
      screen.getByRole("textbox", { name: "来源集团名称" }),
    ).not.toBeRequired();
    expect(document.querySelector('[data-marker="（选填）"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );

    const stores = screen.getByRole("group", { name: "处理门店" });
    expect(stores.querySelector('[data-marker="*"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
