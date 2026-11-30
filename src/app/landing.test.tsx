import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppProvider } from "@/components/shell/app-provider";
import HomePage from "./page";

function renderLanding() {
  return render(
    <AppProvider>
      <HomePage />
    </AppProvider>,
  );
}

describe("landing page", () => {
  it("offers one card per role and no role dropdown", () => {
    renderLanding();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Continue as fan/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Continue as organizer/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Continue as admin/ })).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.queryByText(/demo/i)).not.toBeInTheDocument();
  });

  it("opens every role in a new tab through a role entry link", () => {
    renderLanding();
    const links = [
      ["Continue as fan", /^\/tickets\/?\?as=fan$/],
      ["Continue as organizer", /^\/org\/?\?as=organizer$/],
      ["Continue as admin", /^\/admin\/?\?as=admin$/],
    ] as const;
    for (const [name, href] of links) {
      const link = screen.getByRole("link", { name: new RegExp(name) });
      expect(link.getAttribute("href")).toMatch(href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
      expect(link).toHaveAccessibleName(/Opens in a new tab/);
    }
  });
});
