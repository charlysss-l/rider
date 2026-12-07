import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../services/auth.service";
import { useAuth } from "../context/AuthContext";
import { InputField, Button } from "../components";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await login({ email, password });
      loginUser(data.user, data.token);

      const roleRedirects = {
        customer: "/book",
        rider: "/bookings",
        admin: "/admin-dashboard",
      };
      navigate(roleRedirects[data.user.role] || "/");
    } catch (err) {
      setError(
        err.response?.data?.message || err.response?.data?.error || "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-page flex flex-col">
      <div className="bg-brand-500 text-white px-6 pt-14 pb-20 rounded-b-[32px]">
        <h1 className="text-3xl font-extrabold tracking-tight">RideApp</h1>
        <p className="mt-1 text-brand-100">Fast, affordable rides around the city.</p>
      </div>

      <div className="-mt-12 mx-4 sm:mx-auto w-full sm:max-w-sm bg-card border border-line rounded-2xl shadow-lg p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Welcome back</h2>

        <form onSubmit={handleSubmit}>
          <InputField
            id="email"
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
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
              className="absolute right-3 top-[38px] text-gray-500"
            >
              <span className="material-icons">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>


          {error && <p className="text-sm text-bad mb-4 -mt-2">{error}</p>}

          <Button type="submit" fullWidth disabled={loading}>
            {loading ? "Logging in..." : "Log In"}
          </Button>

          <p className="text-sm text-muted text-center mt-6">
            Don't have an account?{" "}
            <Link to="/register" className="text-brand-700 font-semibold hover:underline">
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
