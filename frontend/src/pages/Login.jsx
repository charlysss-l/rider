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
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">

        {/* LEFT SIDE - BRANDING */}
        <div className="relative hidden md:flex bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 text-white px-8 py-8 md:px-12 lg:px-16 md:py-12 flex-col justify-between overflow-hidden min-h-screen">

          <div className="absolute -top-24 -right-20 w-80 h-80 bg-white/10 rounded-full" />
          <div className="absolute -bottom-32 -left-20 w-96 h-96 bg-white/10 rounded-full" />

          {/* Logo */}
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
                <span className="material-icons text-2xl">
                  local_taxi
                </span>
              </div>
              <span className="text-xl font-bold">RideNow</span>
            </div>
          </div>

          {/* Description */}
          <div className="relative z-10 max-w-lg my-10 md:my-0">
            <span className="text-xs font-semibold uppercase tracking-[3px] text-blue-200">
              Your journey starts here
            </span>

            <h1 className="text-4xl lg:text-6xl font-extrabold leading-tight mt-4 mb-6">
              Ride Hailing App
            </h1>

            <p className="text-blue-100 text-sm lg:text-base leading-relaxed max-w-md">
              Getting where you need to go has never been easier.
              Book a ride, connect with trusted riders, and enjoy
              a convenient and reliable travel experience.
              Your destination is just a few taps away.
            </p>
          </div>

          {/* Footer */}
          <div className="relative z-10">
            <div className="w-12 h-1 bg-white/50 rounded-full mb-4" />

            <p className="text-sm text-blue-200">
              Designed and developed by
            </p>

            <p className="font-semibold mt-1">
              Charlize N.
            </p>

            <p className="text-xs text-blue-300 mt-4">
              © {new Date().getFullYear()} RideNow. All rights reserved.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center px-5 py-4 sm:px-8 md:px-10">

          <div className="w-full max-w-sm">

            <div className="mb-5">
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
                Welcome back
              </span>

              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                Log in to your account
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Enter your credentials to continue your journey.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-2">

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
                  className="absolute right-3 top-1/2 -translate-y-1/2 mt-3 text-slate-400 hover:text-blue-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <span className="material-icons text-lg">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>

              {error && (
                <p className="text-xs text-red-500 bg-red-50 p-2 rounded-lg">
                  {error}
                </p>
              )}

              <div className="pt-2">
                <Button
                  type="submit"
                  fullWidth
                  disabled={loading}
                  
                >
                  {loading ? "Logging in..." : "Log In"}
                </Button>
              </div>

              <p className="text-xs text-slate-500 text-center pt-3">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Sign up
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
