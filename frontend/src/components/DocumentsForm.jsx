import { useState } from "react";
import InputField from "./InputField";
import Button from "./Button";

export default function DocumentsForm({ profile }) {
  const [form, setForm] = useState({
    licenseNumber: profile.license_number || "",
    vehiclePlate: profile.vehicle_plate || "",
    vehicleModel: profile.vehicle_model || "",
    licenseDocUrl: profile.license_doc_url || "",
    governmentIdUrl: profile.government_id_url || "",
    vehicleDocUrl: profile.vehicle_doc_url || "",
  });

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <form className="bg-card border border-line rounded-2xl p-5">
      <h2 className="font-bold text-ink mb-4">Your documents</h2>

      <InputField id="licenseNumber" label="License number" required
        value={form.licenseNumber} onChange={set("licenseNumber")} />
      <InputField id="vehiclePlate" label="Vehicle plate" required
        value={form.vehiclePlate} onChange={set("vehiclePlate")} />
      <InputField id="vehicleModel" label="Vehicle model" required
        value={form.vehicleModel} onChange={set("vehicleModel")} />
      <InputField id="licenseDocUrl" label="License document link" type="url" required
        value={form.licenseDocUrl} onChange={set("licenseDocUrl")} />
      <InputField id="governmentIdUrl" label="Government ID link" type="url" required
        value={form.governmentIdUrl} onChange={set("governmentIdUrl")} />
      <InputField id="vehicleDocUrl" label="Vehicle registration (OR/CR) link" type="url" required
        value={form.vehicleDocUrl} onChange={set("vehicleDocUrl")} />

      <Button type="submit" fullWidth>Submit for approval</Button>
    </form>
  );
}
