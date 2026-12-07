import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getPendingRiders, updateRiderApproval } from "../services/admin.service";
import { Table, Button, DescriptionList } from "../components";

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

export default function RiderApprovals() {
  const [riders, setRiders] = useState([]);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [selectedRider, setSelectedRider] = useState(null);
  const location = useLocation();

  const fetchRiders = async () => {
    setError("");

    try {
      const { data } = await getPendingRiders();

      const riderList = data.riders || [];
      setRiders(riderList);

      const selectedId = location.state?.selectedRiderId;

      if (selectedId) {
        const rider = riderList.find(
          (r) => String(r.id) === String(selectedId)
        );

        if (rider) {
          setSelectedRider(rider);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load riders");
    }
  };

  useEffect(() => {
    fetchRiders();
  }, []);

  const handleDecision = async (riderId, status) => {
    setProcessingId(riderId);
    try {
      await updateRiderApproval(riderId, status);
      setRiders((prev) => prev.filter((r) => r.id !== riderId));
      setSelectedRider(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update rider");
    } finally {
      setProcessingId(null);
    }
  };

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
      key: "view",
      label: "Actions",
      render: (row) => (
        <Button variant="outline" onClick={() => setSelectedRider(row)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Rider Approvals</h1>
      <p className="text-sm text-gray-500 mb-6">Riders waiting for document approval</p>

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      {!selectedRider && (
        <Table columns={columns} data={riders} emptyMessage="No pending riders" />
      )}

      {selectedRider && (
        <div className="max-w-md">
          <Button variant="outline" onClick={() => setSelectedRider(null)}>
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

          <div className="flex gap-2 mt-4">
            <Button
              variant="success"
              fullWidth
              disabled={processingId === selectedRider.id}
              onClick={() => handleDecision(selectedRider.id, "approved")}
            >
              Approve
            </Button>
            <Button
              variant="danger"
              fullWidth
              disabled={processingId === selectedRider.id}
              onClick={() => handleDecision(selectedRider.id, "rejected")}
            >
              Reject
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
