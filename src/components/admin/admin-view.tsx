"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PillTabs } from "@/components/ui/pill-tabs";
import { AdminOverview } from "./admin-overview";
import { VerificationQueue } from "./verification-queue";
import { DataTable, type Column } from "./data-table";
import { useAdminList, useAdminPatch, useAdminStats } from "@/hooks/use-admin";
import { useDebounced } from "@/hooks/use-debounced";
import { DONATION_STATUSES, REQUEST_STATUSES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { AdminDonationRow, AdminRequestRow, AdminUserRow } from "@/lib/admin";

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium" });
const label = (s: string) => s.replace("_", " ").replace(/^\w/, (c) => c.toUpperCase());

function useTableState(defaultSort: string) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<string | undefined>(defaultSort);
  const [dir, setDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("");
  const q = useDebounced(search);
  return {
    search,
    setSearch: (v: string) => {
      setSearch(v);
      setPage(1);
    },
    sort,
    dir,
    toggleSort: (key: string) => {
      if (sort === key) setDir((d) => (d === "asc" ? "desc" : "asc"));
      else {
        setSort(key);
        setDir("asc");
      }
      setPage(1);
    },
    page,
    setPage,
    filter,
    setFilter: (v: string) => {
      setFilter(v);
      setPage(1);
    },
    params: { q: q || undefined, sort, dir, page },
    filterValue: filter || undefined,
  };
}

function FilterSelect({ value, onChange, options, all, name }: { value: string; onChange: (v: string) => void; options: readonly string[]; all: string; name: string }) {
  return (
    <div className="w-44">
      <Select aria-label={name} value={value} onChange={(e) => onChange(e.target.value)} className="h-10">
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {label(o)}
          </option>
        ))}
      </Select>
    </div>
  );
}

function UsersTable() {
  const t = useTableState("createdAt");
  const { data, isPending, isFetching, error, refetch } = useAdminList<AdminUserRow>("users", { ...t.params, role: t.filterValue });
  const patch = useAdminPatch<AdminUserRow>("users");

  const [pendingVerify, setPendingVerify] = useState<{ row: AdminUserRow; verification: "verified" | "rejected" } | null>(null);
  const verify = (row: AdminUserRow, verification: "verified" | "rejected") => setPendingVerify({ row, verification });
  const confirmVerify = () => {
    if (!pendingVerify) return;
    const { row, verification } = pendingVerify;
    setPendingVerify(null);
    patch.mutate({ id: row.id, body: { verification }, optimistic: { isVerified: verification === "verified", verification: row.role === "ngo" ? verification : undefined } });
  };

  const columns: Column<AdminUserRow>[] = [
    { key: "name", header: "Name", sortKey: "name", cell: (u) => <span className="font-semibold">{u.name}</span> },
    { key: "email", header: "Email", sortKey: "email", cell: (u) => u.email },
    { key: "role", header: "Role", sortKey: "role", cell: (u) => <Badge tone={u.role === "admin" ? "red" : u.role === "ngo" ? "blue" : "green"}>{label(u.role)}</Badge> },
    {
      key: "verified",
      header: "Verification",
      sortKey: "isVerified",
      cell: (u) => (
        <motion.span key={String(u.isVerified) + u.verification} layout initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="inline-flex">
          <Badge tone={u.isVerified ? "green" : u.verification === "rejected" ? "red" : "amber"}>{u.isVerified ? "Verified" : u.verification === "rejected" ? "Rejected" : "Pending"}</Badge>
        </motion.span>
      ),
    },
    { key: "createdAt", header: "Joined", sortKey: "createdAt", cell: (u) => fmtDate(u.createdAt) },
    {
      key: "actions",
      header: "Actions",
      cell: (u) =>
        u.role === "ngo" ? (
          <div className="flex gap-2">
            <Button size="sm" disabled={u.isVerified} onClick={() => verify(u, "verified")} aria-label={`Verify ${u.name}`}>
              <BadgeCheck /> Verify
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-danger/50 text-danger hover:bg-danger/10"
              disabled={u.verification === "rejected"}
              onClick={() => verify(u, "rejected")}
              aria-label={`Reject ${u.name}`}
            >
              <X /> Reject
            </Button>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <>
      <ConfirmDialog
        open={!!pendingVerify}
        destructive={pendingVerify?.verification === "rejected"}
        title={pendingVerify?.verification === "verified" ? "Verify this NGO?" : "Reject this NGO?"}
        description={
          <>
            <strong>{pendingVerify?.row.organization ?? pendingVerify?.row.name}</strong> will be notified of your decision.
          </>
        }
        confirmLabel={pendingVerify?.verification === "verified" ? "Verify NGO" : "Reject NGO"}
        onConfirm={confirmVerify}
        onCancel={() => setPendingVerify(null)}
      />
      <DataTable
        label="users"
        columns={columns}
        result={data}
        isPending={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={() => refetch()}
        search={t.search}
        onSearch={t.setSearch}
        searchPlaceholder="Search name, email or organization..."
        sort={t.sort}
        dir={t.dir}
        onSort={t.toggleSort}
        page={t.page}
        onPage={t.setPage}
        filters={<FilterSelect name="Filter by role" value={t.filter} onChange={t.setFilter} options={["donor", "ngo", "admin"]} all="All roles" />}
      />
    </>
  );
}

function StatusSelect({ value, options, onChange, name }: { value: string; options: readonly string[]; onChange: (v: string) => void; name: string }) {
  return (
    <div className="flex items-center gap-2">
      <StatusBadge status={value} />
      <div className="w-36">
        <Select aria-label={name} value={value} onChange={(e) => onChange(e.target.value)} className={cn("h-8 text-xs")}>
          {options.map((o) => (
            <option key={o} value={o}>
              {label(o)}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}

function DonationsTable() {
  const t = useTableState("createdAt");
  const { data, isPending, isFetching, error, refetch } = useAdminList<AdminDonationRow>("donations", { ...t.params, status: t.filterValue });
  const patch = useAdminPatch<AdminDonationRow>("donations");
  const [pendingStatus, setPendingStatus] = useState<{ row: AdminDonationRow; status: string } | null>(null);
  const confirmStatus = () => {
    if (!pendingStatus) return;
    const { row, status } = pendingStatus;
    setPendingStatus(null);
    patch.mutate({ id: row.id, body: { status }, optimistic: { status: status as AdminDonationRow["status"] } });
  };

  const columns: Column<AdminDonationRow>[] = [
    { key: "title", header: "Donation", sortKey: "title", cell: (d) => <span className="font-semibold">{d.title}</span> },
    { key: "donor", header: "Donor", cell: (d) => d.donor },
    { key: "meals", header: "Meals", sortKey: "quantityMeals", cell: (d) => d.quantityMeals },
    { key: "expires", header: "Expires", sortKey: "expiresAt", cell: (d) => fmtDate(d.expiresAt) },
    {
      key: "status",
      header: "Status",
      sortKey: "status",
      cell: (d) => <StatusSelect name={`Status of ${d.title}`} value={d.status} options={DONATION_STATUSES} onChange={(status) => setPendingStatus({ row: d, status })} />,
    },
  ];

  return (
    <>
      <ConfirmDialog
        open={!!pendingStatus}
        title="Override donation status?"
        description={
          <>
            Set <strong>{pendingStatus?.row.title}</strong> to <strong>{pendingStatus ? label(pendingStatus.status) : ""}</strong>. This bypasses the normal workflow.
          </>
        }
        confirmLabel="Change status"
        onConfirm={confirmStatus}
        onCancel={() => setPendingStatus(null)}
      />
      <DataTable
        label="donations"
        columns={columns}
        result={data}
        isPending={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={() => refetch()}
        search={t.search}
        onSearch={t.setSearch}
        searchPlaceholder="Search title or address..."
        sort={t.sort}
        dir={t.dir}
        onSort={t.toggleSort}
        page={t.page}
        onPage={t.setPage}
        filters={<FilterSelect name="Filter by status" value={t.filter} onChange={t.setFilter} options={DONATION_STATUSES} all="All statuses" />}
      />
    </>
  );
}

function RequestsTable() {
  const t = useTableState("createdAt");
  const { data, isPending, isFetching, error, refetch } = useAdminList<AdminRequestRow>("requests", { ...t.params, status: t.filterValue });
  const patch = useAdminPatch<AdminRequestRow>("requests");
  const [pendingStatus, setPendingStatus] = useState<{ row: AdminRequestRow; status: string } | null>(null);
  const confirmStatus = () => {
    if (!pendingStatus) return;
    const { row, status } = pendingStatus;
    setPendingStatus(null);
    patch.mutate({ id: row.id, body: { status }, optimistic: { status: status as AdminRequestRow["status"] } });
  };

  const columns: Column<AdminRequestRow>[] = [
    { key: "code", header: "Request", cell: (r) => <span className="font-mono text-xs font-semibold">{r.code}</span> },
    { key: "donation", header: "Donation", cell: (r) => r.donation },
    { key: "ngo", header: "NGO", cell: (r) => r.ngo },
    { key: "createdAt", header: "Created", sortKey: "createdAt", cell: (r) => fmtDate(r.createdAt) },
    {
      key: "status",
      header: "Status",
      sortKey: "status",
      cell: (r) => <StatusSelect name={`Status of ${r.code}`} value={r.status} options={REQUEST_STATUSES} onChange={(status) => setPendingStatus({ row: r, status })} />,
    },
  ];

  return (
    <>
      <ConfirmDialog
        open={!!pendingStatus}
        title="Override request status?"
        description={
          <>
            Set request <strong>{pendingStatus?.row.code}</strong> to <strong>{pendingStatus ? label(pendingStatus.status) : ""}</strong>. This bypasses the normal workflow.
          </>
        }
        confirmLabel="Change status"
        onConfirm={confirmStatus}
        onCancel={() => setPendingStatus(null)}
      />
      <DataTable
        label="requests"
        columns={columns}
        result={data}
        isPending={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={() => refetch()}
        search={t.search}
        onSearch={t.setSearch}
        searchPlaceholder="Search donation or NGO..."
        sort={t.sort}
        dir={t.dir}
        onSort={t.toggleSort}
        page={t.page}
        onPage={t.setPage}
        filters={<FilterSelect name="Filter by status" value={t.filter} onChange={t.setFilter} options={REQUEST_STATUSES} all="All statuses" />}
      />
    </>
  );
}

type AdminTab = "overview" | "verification" | "users" | "donations" | "requests";

export function AdminView() {
  const [tab, setTab] = useState<AdminTab>("overview");
  const stats = useAdminStats();
  const tabs: { key: AdminTab; label: string; count?: number }[] = [
    { key: "overview", label: "Overview" },
    { key: "verification", label: "NGO verification", count: stats.data?.totals.pendingNgos },
    { key: "users", label: "Users" },
    { key: "donations", label: "Donations" },
    { key: "requests", label: "Requests" },
  ];
  return (
    <>
      <PageHeader title="Admin" description="Monitor the platform, verify NGOs and manage users, donations and requests. Status changes here override the normal workflow." />
      <PillTabs label="Admin sections" layoutId="admin-tab" value={tab} onChange={(k) => setTab(k as AdminTab)} tabs={tabs} className="mb-6" />
      <div role="tabpanel" aria-label={tabs.find((t) => t.key === tab)?.label}>
        {tab === "overview" && <AdminOverview />}
        {tab === "verification" && <VerificationQueue />}
        {tab === "users" && <UsersTable />}
        {tab === "donations" && <DonationsTable />}
        {tab === "requests" && <RequestsTable />}
      </div>
    </>
  );
}
