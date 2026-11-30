"use client";

import { MessageSquare } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { PaginatedList } from "@/components/ui/paginated-list";
import { StatusBadge } from "@/components/ui/status-badge";

export default function MessagesPage() {
  const app = useApp();
  const messages = app.service.listMessages(app.ownerKey);
  return (
    <div className="container fan page">
      <PageHeader title={app.t("messages")} />
      <PaginatedList
        items={messages}
        itemKey={(entry) => `${entry.broadcastId}-${entry.registrationId}`}
        label={app.t("messages")}
        emptyState={<EmptyState icon={MessageSquare} title={app.t("noMessages")} />}
        renderItem={(entry) => (
          <div className="panel">
            <div className="toolbar">
              <StatusBadge
                tone={
                  entry.state === "delivered"
                    ? "success"
                    : entry.state === "failed"
                      ? "danger"
                      : "info"
                }
                icon={MessageSquare}
              >
                {app.t(
                  entry.state === "queued"
                    ? "statusQueued"
                    : entry.state === "sent"
                      ? "statusSent"
                      : entry.state === "delivered"
                        ? "statusDelivered"
                        : "statusFailed",
                )}
              </StatusBadge>
              <time className="muted" dateTime={entry.broadcast.createdAt}>
                {new Intl.DateTimeFormat(app.locale === "sw" ? "sw-KE" : "en-KE", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Africa/Kampala",
                }).format(new Date(entry.broadcast.createdAt))}
              </time>
            </div>
            <p>{entry.broadcast.body}</p>
          </div>
        )}
      />
    </div>
  );
}
