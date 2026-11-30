import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppProvider } from "@/components/shell/app-provider";
import { DataTable } from "./data-table";
import { Pagination } from "./pagination";

function setup(page = 2, total = 95) {
  const onPageChange = vi.fn();
  const onPageSizeChange = vi.fn();
  render(
    <AppProvider>
      <Pagination
        page={page}
        pageSize={10}
        total={total}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </AppProvider>,
  );
  return { onPageChange, onPageSizeChange };
}

describe("Pagination", () => {
  it("shows the range and marks the current page", () => {
    setup();
    expect(screen.getByText("Showing 11 to 20 of 95")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go to page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("moves with the arrows and numbers", () => {
    const { onPageChange } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    fireEvent.click(screen.getByRole("button", { name: "First page" }));
    fireEvent.click(screen.getByRole("button", { name: "Last page" }));
    fireEvent.click(screen.getByRole("button", { name: "Go to page 4" }));
    expect(onPageChange.mock.calls.map((call) => call[0])).toEqual([3, 1, 1, 10, 4]);
  });

  it("disables the backward arrows on the first page", () => {
    setup(1, 25);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "First page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next page" })).toBeEnabled();
  });

  it("offers 10, 25, 50 and 100 rows per page", () => {
    const { onPageSizeChange } = setup();
    fireEvent.click(screen.getByRole("combobox", { name: "Rows per page" }));
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "10",
      "25",
      "50",
      "100",
    ]);
    fireEvent.click(screen.getByRole("option", { name: "50" }));
    expect(onPageSizeChange).toHaveBeenCalledWith(50);
  });

  it("renders nothing for an empty list", () => {
    setup(1, 0);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
});

describe("DataTable", () => {
  const rows = Array.from({ length: 23 }, (_, index) => ({
    id: String(index + 1),
    name: `Row ${index + 1}`,
  }));

  function table(resetKey: string) {
    return (
      <AppProvider>
        <DataTable
          caption="Rows"
          rows={rows}
          rowKey={(row) => row.id}
          resetKey={resetKey}
          emptyState={<p>Nothing here</p>}
          columns={[{ id: "name", header: "Name", cell: (row) => row.name }]}
        />
      </AppProvider>
    );
  }

  it("shows 10 rows first and pages through the rest", () => {
    render(table("a"));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(11);
    fireEvent.click(screen.getByRole("button", { name: "Last page" }));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(4);
    expect(screen.getByText("Showing 21 to 23 of 23")).toBeInTheDocument();
  });

  it("goes back to page 1 when the reset key changes", () => {
    const view = render(table("a"));
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Showing 11 to 20 of 23")).toBeInTheDocument();
    view.rerender(table("b"));
    expect(screen.getByText("Showing 1 to 10 of 23")).toBeInTheDocument();
  });

  it("shows the empty state when there are no rows", () => {
    render(
      <AppProvider>
        <DataTable
          caption="Rows"
          rows={[]}
          rowKey={(row: { id: string }) => row.id}
          emptyState={<p>Nothing here</p>}
          columns={[]}
        />
      </AppProvider>,
    );
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
  });
});
