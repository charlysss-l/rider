import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">
        Dashboard
      </h1>

      <p className="mt-1 text-gray-500">
        Welcome back, {user?.fullName || "User"}!
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <p className="text-sm text-gray-500">Name</p>
          <p className="mt-2 font-semibold text-gray-900">
            {user?.fullName}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <p className="text-sm text-gray-500">Email</p>
          <p className="mt-2 font-semibold text-gray-900">
            {user?.email}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <p className="text-sm text-gray-500">Role</p>
          <p className="mt-2 font-semibold text-blue-600 capitalize">
            {user?.role}
          </p>
        </div>
      </div>
    </div>
  );
}
