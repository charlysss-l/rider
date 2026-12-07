import { useEffect, useState, useCallback } from "react";
import { getRejectedRiders } from "../services/admin.service";
import { Table, Button, DescriptionList } from "../components";

const isHttpUrl = (u) => /^https?:\/\//i.test(u || "");

function DocLink({ href, children }) {
  if (!isHttpUrl(href)) {
    return (
      <span className="text-xs text-muted">
        {children} (document unavailable)
      </span>
    );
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

export default function RejectedRiders() {
  const [riders, setRiders] = useState([]);
  const [error, setError] = useState("");
  const [selectedRider, setSelectedRider] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRiders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await getRejectedRiders();

      const riderList = data.riders || [];
      setRiders(riderList);

      setSelectedRider((current) => {
        if (!current) return null;

        return (
          riderList.find(
            (r) => String(r.id) === String(current.id)
          ) || null
        );
      });

    } catch (err) {
      console.error("REJECTED RIDERS ERROR:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to load rejected riders"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRiders();
  }, [fetchRiders]);

  const columns = [
    { key: "full_name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    {
      key: "vehicle",
      label: "Vehicle",
      render: (r) => (
        <div>
          <p>{r.vehicle_model || "Not provided"}</p>
          <p className="text-xs text-muted">
            {r.vehicle_plate || "No plate"}
          </p>
        </div>
      ),
    },
    {
      key: "license_number",
      label: "License no.",
      render: (r) => r.license_number || "Not provided",
    },
    {
      key: "status",
      label: "Status",
      render: () => (
        <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
          Rejected
        </span>
      ),
    },
    {
      key: "view",
      label: "Actions",
      render: (row) => (
        <Button
          variant="outline"
          onClick={() => setSelectedRider(row)}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <div className="p-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Rejected Riders
          </h1>

          <p className="text-sm text-gray-500">
            List of riders with rejected applications
          </p>
        </div>

        <Button variant="outline" onClick={fetchRiders} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </Button>
      </div>

      {error && (
        <p className="text-sm text-red-500 mb-4">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">
          Loading rejected riders...
        </p>
      ) : selectedRider ? (
        <div className="max-w-md">
          <Button
            variant="outline"
            onClick={() => setSelectedRider(null)}
          >
            ← Back to list
          </Button>

          <div className="mt-4">
            <DescriptionList
              items={[
                { label: "Name", value: selectedRider.full_name },
                { label: "Email", value: selectedRider.email },
                { label: "Phone", value: selectedRider.phone },
                { label: "License #", value: selectedRider.license_number },
                { label: "Vehicle", value: selectedRider.vehicle_model },
                { label: "Plate", value: selectedRider.vehicle_plate },
                { label: "Status", value: "Rejected" },
              ]}
            />
          </div>

          <div className="mt-6 border border-gray-200 rounded-xl p-4">
            <h3 className="text-sm font-bold text-gray-900 mb-4">
              Submitted Documents
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Driver's License
                </span>
                <DocLink href={selectedRider.license_doc_url}>
                  View Document
                </DocLink>
              </div>

              <div className="border-t border-gray-100" />

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Government ID
                </span>
                <DocLink href={selectedRider.government_id_url}>
                  View Document
                </DocLink>
              </div>

              <div className="border-t border-gray-100" />

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Vehicle OR/CR
                </span>
                <DocLink href={selectedRider.vehicle_doc_url}>
                  View Document
                </DocLink>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <span className="px-4 py-2 rounded-full bg-red-100 text-red-700 text-sm font-semibold">
              Rider Rejected
            </span>
          </div>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">
            Total rejected riders: {riders.length}
          </p>

          <Table
            columns={columns}
            data={riders}
            emptyMessage="No rejected riders yet."
          />
        </>
      )}
    </div>
  );
}
