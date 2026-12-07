import { useEffect, useState } from "react";
import { getApprovedRiders } from "../services/admin.service";
import { Table, Button, DescriptionList } from "../components";

const isHttpUrl = (u) => /^https?:\/\//i.test(u || "");

function DocLink({ href, children }) {
  if (!isHttpUrl(href)) {
    return (
      <span className="text-xs text-muted">
        {children} (invalid link)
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

export default function ApprovedRiders() {
  const [riders, setRiders] = useState([]);
  const [error, setError] = useState("");
  const [selectedRider, setSelectedRider] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRiders = async () => {
    setError("");

    try {
      const { data } = await getApprovedRiders();

      const riderList = data.riders || [];
      setRiders(riderList);

      if (selectedRider) {
        const updatedRider = riderList.find(
          (r) => String(r.id) === String(selectedRider.id)
        );

        setSelectedRider(updatedRider || null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load approved riders"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiders();
  }, []);

  const columns = [
    { key: "full_name", label: "Name" },
    { key: "email", label: "Email" },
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
      key: "status",
      label: "Status",
      render: () => (
        <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
          Approved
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
      <h1 className="text-2xl font-bold text-gray-900 mb-1">
        Approved Riders
      </h1>

      <p className="text-sm text-gray-500 mb-6">
        List of riders with approved applications
      </p>

      {error && (
        <p className="text-sm text-red-500 mb-4">{error}</p>
      )}

      {loading && (
        <p className="text-sm text-gray-500">
          Loading approved riders...
        </p>
      )}

      {!loading && !selectedRider && (
        <>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500">
              Total approved riders: {riders.length}
            </p>

            <Button variant="outline" onClick={fetchRiders}>
              Refresh
            </Button>
          </div>

          <Table
            columns={columns}
            data={riders}
            emptyMessage="No approved riders yet."
          />
        </>
      )}

      {selectedRider && (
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
                { label: "Status", value: "Approved" },
              ]}
            />
          </div>

          <div className="mt-6 border border-gray-200 rounded-xl p-4">
            <h3 className="text-sm font-bold text-gray-900 mb-4">
              Submitted Documents
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    Driver's License
                  </p>
                  <p className="text-xs text-gray-500">
                    License verification
                  </p>
                </div>

                <DocLink href={selectedRider.license_doc_url}>
                  View Document
                </DocLink>
              </div>

              <div className="border-t border-gray-100" />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    Government ID
                  </p>
                  <p className="text-xs text-gray-500">
                    Identity verification
                  </p>
                </div>

                <DocLink href={selectedRider.government_id_url}>
                  View Document
                </DocLink>
              </div>

              <div className="border-t border-gray-100" />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    Vehicle OR/CR
                  </p>
                  <p className="text-xs text-gray-500">
                    Vehicle registration verification
                  </p>
                </div>

                <DocLink href={selectedRider.vehicle_doc_url}>
                  View Document
                </DocLink>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <span className="px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-semibold">
              Rider Approved
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
