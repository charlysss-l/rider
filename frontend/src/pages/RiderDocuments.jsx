import { useEffect, useState } from "react";
import { getPendingRiders, updateRiderApproval } from "../services/admin.service";
import { Table, Button, DescriptionList } from "../components";

export default function RiderApprovals() {
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [selectedRider, setSelectedRider] = useState(null);

  const fetchRiders = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getPendingRiders();
      setRiders(data.riders);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load riders");
    } finally {
      setLoading(false);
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
    { key: "vehicle_plate", label: "Plate" },
    {
      key: "view",
      label: "",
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
          <Button variant="outline" onClick={() => setSelectedRider(null)} className="mb-4">
            ← Back to list
          </Button>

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
