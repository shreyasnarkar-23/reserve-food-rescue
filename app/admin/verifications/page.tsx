"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckSquare,
  XCircle,
  CheckCircle2,
  ArrowLeft,
  Building2,
  FileText,
  Loader2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

interface VerificationItem {
  id: string;
  name: string;
  type: string;
  contact: string;
  address: string;
  headcount?: number;
  diet?: string;
  docKey?: string;
  docUrl?: string;
  hasDoc?: boolean;
  entityType: "RECEIVER" | "RIDER";
}

export default function AdminVerificationsPage() {
  const [items, setItems] = useState<VerificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadVerifications() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/admin/verify");
        if (res.ok) {
          const data = await res.json();
          setItems(data.items || []);
        } else {
          const errData = await res.json().catch(() => ({}));
          setError(errData.error || "Failed to load pending verifications");
        }
      } catch (err: any) {
        console.error("Failed to load verifications:", err);
        setError("Failed to load pending verifications. Please check network connection.");
      } finally {
        setLoading(false);
      }
    }

    loadVerifications();
  }, []);

  const handleAction = async (item: VerificationItem, action: "APPROVE" | "REJECT") => {
    setProcessingId(item.id);
    setError(null);

    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityId: item.id,
          entityType: item.entityType,
          action,
          rejectionReason: action === "REJECT" ? "Document incomplete or unverified" : null,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Failed to ${action.toLowerCase()} application`);
      }

      // Remove from pending UI list ONLY on successful response
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err: any) {
      console.error(`Error during verification action (${action}):`, err);
      setError(err?.message || `Failed to process ${action.toLowerCase()} request. Application remains in queue.`);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-bg-subtle py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-emerald-700 font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Console
        </Link>

        {/* Title Bar */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Compliance Verification
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-ink-secondary">Vetting Queue</span>
            </div>
            <h1 className="text-2xl font-black text-forest-950 mt-1">
              Receiver &amp; Volunteer Verification
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Review NGO registration documents and driving licenses before authorizing actual food allocations.
            </p>
          </div>

          <Badge variant="lime" className="px-3 py-1 font-bold text-xs">
            {items.length} Pending Approval
          </Badge>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-xs p-3.5 rounded-xl">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center text-xs text-ink-secondary flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
            <span>Loading verification queue...</span>
          </div>
        ) : items.length === 0 ? (
          <Card className="border-dashed bg-white p-12 text-center space-y-3">
            <CheckSquare className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-base font-bold text-forest-950">Verification Queue Clear</h3>
            <p className="text-xs text-ink-secondary max-w-sm mx-auto">
              All submitted receiver and rider registration requests have been authenticated.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.id} className="border-emerald-200 overflow-hidden bg-white shadow-xs">
                <div className="bg-forest-950 text-white p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-lime-accent" />
                    <span className="font-bold text-base text-white">{item.name}</span>
                    <Badge variant="lime" className="text-[10px]">
                      {item.entityType}
                    </Badge>
                  </div>
                  <span className="text-xs font-mono text-gray-300">{item.id}</span>
                </div>

                <CardContent className="p-5 space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <span className="text-ink-secondary text-[11px] block">Entity Category</span>
                      <span className="font-bold text-forest-950">{item.type}</span>
                    </div>
                    <div>
                      <span className="text-ink-secondary text-[11px] block">Contact Lead</span>
                      <span className="font-bold text-forest-950">{item.contact}</span>
                    </div>
                    <div>
                      <span className="text-ink-secondary text-[11px] block">Location Address</span>
                      <span className="font-bold text-forest-950">{item.address}</span>
                    </div>
                  </div>

                  {item.entityType === "RECEIVER" && (
                    <div className="bg-bg-subtle p-3.5 rounded-xl border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap items-center gap-4">
                        {item.headcount && (
                          <span>
                            Beneficiary: <strong>{item.headcount} people</strong>
                          </span>
                        )}
                        {item.diet && (
                          <span>
                            Dietary: <strong>{item.diet}</strong>
                          </span>
                        )}
                      </div>
                      <div>
                        {(() => {
                          const proxyUrl =
                            item.docUrl ||
                            (item.docKey
                              ? `/api/documents/${encodeURIComponent(item.docKey)}`
                              : null);

                          return proxyUrl ? (
                            <a
                              href={proxyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-xs hover:bg-emerald-100 transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5 text-emerald-600" />
                              <span>View Certificate (PDF)</span>
                              <ExternalLink className="w-3 h-3 text-emerald-600" />
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-medium">
                              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                              No registration certificate uploaded
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAction(item, "REJECT")}
                      disabled={processingId === item.id}
                      className="text-xs border-red-300 text-red-700 hover:bg-red-50 gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject Application
                    </Button>

                    <Button
                      variant="emerald"
                      size="sm"
                      onClick={() => handleAction(item, "APPROVE")}
                      disabled={processingId === item.id}
                      className="text-xs font-bold gap-1.5 shadow-sm"
                    >
                      {processingId === item.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                      Approve &amp; Certify
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
