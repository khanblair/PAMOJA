"use client";

import { Button } from "@/components/ui/button";
import { useApp } from "./app-provider";

type StatusBannersProps = { offline: boolean; updateReady: boolean };

export function StatusBanners({ offline, updateReady }: StatusBannersProps) {
  const app = useApp();
  return (
    <>
      {offline && (
        <div className="offline-banner" role="status">
          {app.t("offline")}
        </div>
      )}
      {updateReady && (
        <div className="offline-banner" role="status">
          {app.t("updateReady")}{" "}
          <Button variant="quiet" size="sm" onClick={() => location.reload()}>
            {app.t("reload")}
          </Button>
        </div>
      )}
      {app.invalidData && (
        <div className="alert error container" role="alert">
          {app.t("invalidData")}{" "}
          <Button size="sm" onClick={app.resetInvalidData}>
            {app.t("resetData")}
          </Button>
        </div>
      )}
      {app.store.hasStorageError() && (
        <div className="alert error container" role="alert">
          {app.t("storageError")}
        </div>
      )}
    </>
  );
}
