
import { useState } from "react";
import { submitDocuments } from "../services/rider.service";
import InputField from "./InputField";
import Button from "./Button";

export default function DocumentsForm({ profile, onSubmitted }) {
  const [form, setForm] = useState({
    licenseNumber: profile.license_number || "",
    vehiclePlate: profile.vehicle_plate || "",
    vehicleModel: profile.vehicle_model || "",
    licenseDocUrl: profile.license_doc_url || "",
    governmentIdUrl: profile.government_id_url || "",
    vehicleDocUrl: profile.vehicle_doc_url || "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await submitDocuments(form);

      // Update RiderProfile immediately without refreshing
      onSubmitted(data.profile);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to submit documents"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-card border border-line rounded-2xl p-5"
    >
      <h2 className="font-bold text-ink mb-4">Your documents</h2>

      <InputField
        id="licenseNumber"
        label="License number"
        required
        value={form.licenseNumber}
        onChange={set("licenseNumber")}
      />

      <InputField
        id="vehiclePlate"
        label="Vehicle plate"
        required
        value={form.vehiclePlate}
        onChange={set("vehiclePlate")}
      />

      <InputField
        id="vehicleModel"
        label="Vehicle model"
        required
        value={form.vehicleModel}
        onChange={set("vehicleModel")}
      />

      <InputField
        id="licenseDocUrl"
        label="License document link"
        type="url"
        required
        value={form.licenseDocUrl}
        onChange={set("licenseDocUrl")}
      />

      <InputField
        id="governmentIdUrl"
        label="Government ID link"
        type="url"
        required
        value={form.governmentIdUrl}
        onChange={set("governmentIdUrl")}
      />

      <InputField
        id="vehicleDocUrl"
        label="Vehicle registration (OR/CR) link"
        type="url"
        required
        value={form.vehicleDocUrl}
        onChange={set("vehicleDocUrl")}
      />

      {error && (
        <p className="text-sm text-bad mb-3">{error}</p>
      )}

      <Button type="submit" fullWidth disabled={loading}>
        {loading ? "Submitting..." : "Submit for approval"}
      </Button>
    </form>
  );
}
