"use client";

import React, { useState } from "react";
import { Dialog, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { sendBulkEmails } from "@/app/actions/email";
import { Send, Loader2, CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/client-errors";

type Result = { leadId: string; success: boolean; error?: string };

export function BulkEmailDialog({
  leadIds,
  onClose,
  onDone,
}: {
  leadIds: string[];
  onClose: () => void;
  onDone: () => void;
}) {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [done, setDone] = useState(false);

  const handleSend = async () => {
    setRunning(true);
    try {
      const res = await sendBulkEmails(leadIds);
      setResults(res);
      setDone(true);
    } catch (err) {
      toast.error(getErrorMessage(err, "Bulk email failed"));
    } finally {
      setRunning(false);
    }
  };

  const succeeded = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;

  return (
    <Dialog open onClose={onClose} className="max-w-md">
      <DialogTitle>Bulk Email Outreach</DialogTitle>

      {!done ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-600">
              This will AI-generate and send personalized cold emails to{" "}
              <span className="text-slate-900 font-semibold">{leadIds.length} companies</span>.
            </p>
            <ul className="mt-3 space-y-1 text-xs text-slate-500">
              <li>• Emails generated individually via OpenAI</li>
              <li>• Sent sequentially (1/sec rate limit)</li>
              <li>• Only leads with email addresses will receive emails</li>
              <li>• All sent emails will be logged</li>
            </ul>
          </div>

          {running && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
              Sending emails... this may take a while
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose} disabled={running}>
              Cancel
            </Button>
            <Button
              onClick={handleSend}
              disabled={running}
            >
              {running ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              {running ? "Sending..." : `Send to ${leadIds.length}`}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-center">
              <p className="text-2xl font-bold text-emerald-600">{succeeded}</p>
              <p className="text-xs text-emerald-700/70">Sent</p>
            </div>
            <div className="rounded-xl border border-rose-100 bg-rose-50 p-3 text-center">
              <p className="text-2xl font-bold text-rose-600">{failed}</p>
              <p className="text-xs text-rose-700/70">Failed</p>
            </div>
          </div>

          {results.length > 0 && (
            <div className="max-h-48 overflow-y-auto space-y-1">
              {results.map((r) => (
                <div
                  key={r.leadId}
                  className={cn(
                    "flex items-center gap-2 rounded px-2 py-1 text-xs",
                    r.success ? "text-emerald-600" : "text-rose-600"
                  )}
                >
                  {r.success ? (
                    <CheckCircle className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="truncate">{r.leadId}</span>
                  {r.error && (
                    <span className="text-slate-400 ml-auto shrink-0">{r.error}</span>
                  )}
                </div>
              ))}
            </div>
          )}

          <Button onClick={onDone} className="w-full">
            Done
          </Button>
        </div>
      )}
    </Dialog>
  );
}
