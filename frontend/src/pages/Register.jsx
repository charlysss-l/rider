import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register } from "../services/auth.service";
import { useAuth } from "../context/AuthContext";
import { InputField, Button } from "../components";

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const phoneRegex = /^09\d{9}$/;

    if (!phoneRegex.test(phone)) {
      setError("Phone number must start with 09 and contain exactly 11 digits.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await register({ fullName, email, phone, password, role });
      loginUser(data.user, data.token);

      const roleRedirects = {
        customer: "/book",
        rider: "/bookings",
        admin: "/admin-dashboard",
      };
      navigate(roleRedirects[data.user.role] || "/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-xl border border-gray-200 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Create account</h1>
        <p className="text-sm text-gray-500 mb-6">Sign up to get started</p>

        <form onSubmit={handleSubmit}>
          <InputField
            id="fullName"
            label="Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <InputField
            id="email"
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <InputField
            id="phone"
            label="Phone Number"
            type="tel"
            required
            value={phone}
            placeholder="09XXXXXXXXX"
            maxLength={11}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "").slice(0, 11);
              setPhone(value);
            }}
          />
          <p className="text-xs text-gray-500 mb-3">
            Enter an 11-digit Philippine mobile number starting with 09.
          </p>
          <div className="relative">
            <InputField
              id="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 mt-3 flex items-center justify-center text-gray-500"
            >
              <span className="material-icons">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              I am a
            </label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={role === "customer" ? "primary" : "outline"}
                fullWidth
                onClick={() => setRole("customer")}
              >
                Customer
              </Button>
              <Button
                type="button"
                variant={role === "rider" ? "primary" : "outline"}
                fullWidth
                onClick={() => setRole("rider")}
              >
                Rider
              </Button>
            </div>
          </div>

          {error && <p className="text-sm text-red-500 mb-4 -mt-2">{error}</p>}

          <Button type="submit" variant="primary" fullWidth disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <p className="text-sm text-gray-500 text-center mt-6">
          Already have an account?{" "}
          <Link to="/" className="text-blue-600 font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
