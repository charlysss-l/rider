import { useEffect, useState } from "react";
import { getMyProfile, toggleOnlineStatus } from "../services/rider.service";
import { StatusBadge, DocumentsForm, DescriptionList, Toggle } from "../components";

const STATUS_MESSAGES = {
  pending: "Your documents are being reviewed by an admin.",
  approved: "You're approved. You can go online and accept rides.",
  rejected: "Your application was rejected. Check your details and submit again.",
};

export default function RiderProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toggling, setToggling] = useState(false);
  const [toggleError, setToggleError] = useState("");

  useEffect(() => {
    getMyProfile()
      .then(({ data }) => setProfile(data.profile))
      .catch((err) =>
        setError(err.response?.data?.message || "Failed to load your profile")
      )
      .finally(() => setLoading(false));
  }, []);

  const submitted = Boolean(profile?.license_number);

  const handleToggle = async (next) => {
    setToggling(true);
    setToggleError("");
    try {
      const { data } = await toggleOnlineStatus(next);
      setProfile(data.profile);
    } catch (err) {
      setToggleError(err.response?.data?.message || "Couldn't update your status");
    } finally {
      setToggling(false);
    }
  };

  const approved = profile?.approval_status === "approved";

  return (
    <div className="max-w-xl mx-auto p-10">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Rider profile</h1>
      <p className="text-sm text-muted mb-4">Manage your verification and availability.</p>

      {loading && <p className="text-sm text-muted py-10 text-center">Loading…</p>}
      {error && <p className="text-sm text-bad py-10 text-center">{error}</p>}

      {profile && (
        <div className="bg-card border border-line rounded-2xl p-4 mb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted">
                  {approved
                    ? "Go online to receive ride requests."
                    : "Available after your account is approved"}
                </p>
              </div>
              <Toggle
                checked={profile.is_online}
                onChange={handleToggle}
                disabled={!approved || toggling}
                label="Online status"
              />
            </div>
            {toggleError && <p className="text-sm text-bad mt-2">{toggleError}</p>}
        </div>
      )}

      {profile && (
        <div className="bg-card border border-line rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between mb-1">
            <p className="font-bold text-ink">Verification</p>
            {submitted && <StatusBadge status={profile.approval_status} />}
          </div>
          <p className="text-sm text-muted">
            {submitted
              ? STATUS_MESSAGES[profile.approval_status]
              : "Submit your documents to start accepting rides."}
          </p>
        </div>
      )}

      {profile && (
        <>
          {profile.approval_status === "approved" ? (
            <DescriptionList
              items={[
                { label: "License no.", value: profile.license_number },
                { label: "Vehicle", value: profile.vehicle_model },
                { label: "Plate", value: profile.vehicle_plate },
              ]}
            />
          ) : submitted && profile.approval_status === "pending" ? (
            <div className="bg-card border border-line rounded-2xl p-6 text-center">
              <div className="text-4xl mb-3">⏳</div>
              <h2 className="text-lg font-bold text-ink">
                Waiting for Approval
              </h2>
              <p className="text-sm text-muted mt-2">
                Your documents have been successfully submitted and are currently
                being reviewed by our admin team.
              </p>
              <p className="text-xs text-muted mt-3">
                We'll update your account once your verification is complete.
              </p>
            </div>
          ) : (
            <DocumentsForm
              profile={profile}
              onSubmitted={setProfile}
            />
          )}
        </>
      )}
    </div>
  );
}
