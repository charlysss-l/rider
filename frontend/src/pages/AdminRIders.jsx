import { useEffect, useState } from "react";
import { getPendingRiders, updateRiderApproval } from "../services/admin.service"; // NEW: updateRiderApproval
import { Table, StatusBadge, Button } from "../components";

const isHttpUrl = (u) => /^https?:\/\//i.test(u || "");

function DocLink({ href, children }) {
  if (!isHttpUrl(href)) {
    return <span className="text-xs text-muted">{children} (invalid link)</span>;
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-sm font-semibold text-brand-700 hover:underline"
    >
      {children}
    </a>
  );
}

export default function AdminRiders() {
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    getPendingRiders()
      .then(({ data }) => setRiders(data.riders))
      .catch((err) =>
        setError(err.response?.data?.message || "Failed to load pending riders")
      )
      .finally(() => setLoading(false));
  }, []);

  const handleDecision = async (rider, status) => {
    if (status === "rejected" && !window.confirm(`Reject ${rider.full_name}?`)) return;

    setActingId(rider.id);
    setActionError("");
    try {
      await updateRiderApproval(rider.id, status);
      setRiders((prev) => prev.filter((r) => r.id !== rider.id));
    } catch (err) {
      setActionError(err.response?.data?.message || "Couldn't update this rider");
    } finally {
      setActingId(null);
    }
  };

  const columns = [
    {
      key: "full_name",
      label: "Rider",
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.full_name}</p>
          <p className="text-xs text-muted">
            {r.email} · {r.phone}
          </p>
        </div>
      ),
    },
    {
      key: "vehicle",
      label: "Vehicle",
      render: (r) => (
        <div>
          <p>{r.vehicle_model}</p>
          <p className="text-xs text-muted">{r.vehicle_plate}</p>
        </div>
      ),
    },
    { key: "license_number", label: "License no." },
    {
      key: "documents",
      label: "Documents",
      render: (r) => (
        <div className="flex flex-col gap-1">
          <DocLink href={r.license_doc_url}>License</DocLink>
          <DocLink href={r.government_id_url}>Government ID</DocLink>
          <DocLink href={r.vehicle_doc_url}>OR/CR</DocLink>
        </div>
      ),
    },
    {
      key: "approval_status",
      label: "Status",
      render: (r) => <StatusBadge status={r.approval_status} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex gap-2">
          <Button
            variant="success"
            disabled={actingId === r.id}
            onClick={() => handleDecision(r, "approved")}
          >
            Approve
          </Button>
          <Button
            variant="danger"
            disabled={actingId === r.id}
            onClick={() => handleDecision(r, "rejected")}
          >
            Reject
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Rider approvals</h1>
      <p className="text-sm text-muted mb-6">
        Review documents and approve or reject new riders.
      </p>

      <h2 className="font-bold text-ink mb-3">
        Pending approvals{!loading && !error ? ` (${riders.length})` : ""}
      </h2>

      {loading && <p className="text-sm text-muted py-10 text-center">Loading…</p>}
      {error && <p className="text-sm text-bad py-10 text-center">{error}</p>}
      {actionError && <p className="text-sm text-bad mb-3">{actionError}</p>}

      {!loading && !error && (
        <Table columns={columns} data={riders} emptyMessage="No riders waiting for approval." />
      )}
    </div>
  );
}
