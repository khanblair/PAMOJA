import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppProvider } from "@/components/shell/app-provider";
import HomePage from "./page";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/",
}));

function renderLanding() {
  return render(
    <AppProvider>
      <HomePage />
    </AppProvider>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  push.mockClear();
});

describe("landing page", () => {
  it("offers one card per role and no role dropdown", () => {
    renderLanding();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continue as fan/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continue as organizer/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continue as admin/ })).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.queryByText(/demo/i)).not.toBeInTheDocument();
  });

  it("opens a role in a new tab with a copy of the session, then signs out here", () => {
    let sessionWhenOpened: string | null = null;
    const open = vi.spyOn(window, "open").mockImplementation(() => {
      sessionWhenOpened = sessionStorage.getItem("pamoja:session");
      return {} as Window;
    });
    renderLanding();
    fireEvent.click(screen.getByRole("button", { name: /Continue as organizer/ }));
    expect(open).toHaveBeenCalledWith("/org/", "_blank");
    expect(sessionWhenOpened).toBe("organizer");
    expect(sessionStorage.getItem("pamoja:session")).toBeNull();
    expect(push).not.toHaveBeenCalled();
    const saved = JSON.parse(localStorage.getItem("pamoja:data") ?? "{}");
    expect(saved.audit.at(-1).action).toBe("auth.login");
  });

  it("falls back to this tab when the browser blocks the new tab", () => {
    vi.spyOn(window, "open").mockImplementation(() => null);
    renderLanding();
    fireEvent.click(screen.getByRole("button", { name: /Continue as admin/ }));
    expect(push).toHaveBeenCalledWith("/admin/");
    expect(sessionStorage.getItem("pamoja:session")).toBe("admin");
  });
});
