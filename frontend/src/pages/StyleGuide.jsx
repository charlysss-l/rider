import { useState } from "react";
import { Label, InputField, TextArea, Button, Table, Sidebar, Pagination, StatusBadge, DescriptionList, StatCard, ActiveRideCard } from "../components";

export default function StyleGuide() {
  const [inputValue, setInputValue] = useState("");
  const [textAreaValue, setTextAreaValue] = useState("");
  const [currentPage, setCurrentPage] = useState(4);

  const sampleColumns = [
    { key: "pickup_address", label: "Pickup" },
    { key: "estimated_fare", label: "Fare" },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            row.status === "completed"
              ? "bg-green-100 text-green-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {row.status}
        </span>
      ),
    },
  ];

  const sampleData = [
    { id: "1", pickup_address: "Main St", estimated_fare: "150.00", status: "completed" },
    { id: "2", pickup_address: "Side St", estimated_fare: "200.00", status: "pending" },
  ];

  const sampleNavItems = [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/history", label: "History" },
  ];

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-12">
      <h1 className="text-3xl font-bold text-gray-900">Component Style Guide</h1>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Label</h2>
        <div className="space-y-2 bg-white p-6 rounded-xl border border-gray-200">
          <Label htmlFor="ex1">Optional Label</Label>
          <Label htmlFor="ex2" required>Required Label</Label>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">InputField</h2>
        <div className="bg-white p-6 rounded-xl border border-gray-200 space-y-4 max-w-sm">
          <InputField
            id="normal-input"
            label="Normal Input"
            placeholder="Type something..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <InputField
            id="required-input"
            label="Required Input"
            required
            placeholder="Required field"
          />
          <InputField
            id="error-input"
            label="Input with Error"
            placeholder="This has an error"
            error="This field is required"
          />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">TextArea</h2>
        <div className="bg-white p-6 rounded-xl border border-gray-200 max-w-sm">
          <TextArea
            id="textarea-example"
            label="Comment"
            placeholder="Leave a comment..."
            value={textAreaValue}
            onChange={(e) => setTextAreaValue(e.target.value)}
          />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Button</h2>
        <div className="bg-white p-6 rounded-xl border border-gray-200 flex flex-wrap gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="success">Success</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="primary" disabled>Disabled</Button>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Table</h2>
        <Table columns={sampleColumns} data={sampleData} />
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Table (Empty State)</h2>
        <Table columns={sampleColumns} data={[]} emptyMessage="No bookings yet" />
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Pagination</h2>
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <Pagination
            currentPage={currentPage}
            totalPages={10}
            onPageChange={setCurrentPage}
          />
          <p className="text-center text-xs text-gray-400 mt-2">
            Current page: {currentPage}
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Sidebar</h2>
        <div className="border border-gray-200 rounded-xl overflow-hidden" style={{ height: "400px" }}>
          <Sidebar
            logo="RideApp"
            navItems={sampleNavItems}
            userName="Test User"
            onSignOut={() => alert("Sign out clicked")}
          />
        </div>
      </section>
  
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Status Badge</h2>
        <div className="bg-white p-6 rounded-xl border border-gray-200 flex flex-wrap gap-2">      
          <StatusBadge status="active" />
          <StatusBadge status="inactive" />
          <StatusBadge status="pending" />
          <StatusBadge status="approved" />
          <StatusBadge status="rejected" />
          <StatusBadge status="online" />
          <StatusBadge status="offline" />
          <StatusBadge status="completed" />
          <StatusBadge status="cancelled" />
          <StatusBadge status="accepted" />
          <StatusBadge status="in_progress" />
          <StatusBadge status="something_unknown" />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">DescriptionList</h2>
        <DescriptionList
          items={[
            { label: "Pickup address", value: "123 Main St" },
            { label: "Destination", value: "456 Side St" },
            { label: "Fare", value: "₱150.00" },
            { label: "Status", value: <StatusBadge status="completed" /> },
          ]}
        />
      </section>
      
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">StatCard</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Total Customers" value={123} />
          <StatCard label="Active Riders" value={12} subtext="Online now" />
          <StatCard label="Today's Revenue" value="₱1,250.00" />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">ActiveRideCard</h2>
        <ActiveRideCard
          booking={{
            pickup_address: "123 Main St",
            destination_address: "456 Side St",
            estimated_fare: "150.00",
            status: "completed",
          }}
        />
      </section>
    </div>
  );
}
