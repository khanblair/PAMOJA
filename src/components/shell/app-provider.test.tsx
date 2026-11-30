import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AppProvider, useApp } from "./app-provider";

function Probe() {
  const { session, ready } = useApp();
  return <p data-testid="role">{ready ? (session?.role ?? "none") : "loading"}</p>;
}

function renderAt(url: string) {
  window.history.pushState({}, "", url);
  return render(
    <AppProvider>
      <Probe />
    </AppProvider>,
  );
}

afterEach(() => window.history.pushState({}, "", "/"));

describe("role entry link", () => {
  it("signs this tab in as the role, records the login and removes the parameter", async () => {
    renderAt("/org/?as=organizer&keep=1");
    expect(await screen.findByText("org")).toBeInTheDocument();
    expect(sessionStorage.getItem("pamoja:session")).toBe("organizer");
    expect(window.location.search).toBe("?keep=1");
    const saved = JSON.parse(localStorage.getItem("pamoja:data") ?? "{}");
    expect(saved.audit.at(-1).action).toBe("auth.login");
  });

  it("ignores an unknown role and still removes the parameter", async () => {
    renderAt("/org/?as=nobody");
    expect(await screen.findByText("none")).toBeInTheDocument();
    expect(sessionStorage.getItem("pamoja:session")).toBeNull();
    expect(window.location.search).toBe("");
  });

  it("starts signed out without the parameter", async () => {
    renderAt("/org/");
    expect(await screen.findByText("none")).toBeInTheDocument();
  });
});
