export const navigation = {
  customer: [
    {
      title: "Main",
      items: [
        { label: "Book a Ride", path: "/book" },
        { label: "Profile", path: "/profile" },
        { label: "History", path: "/history" },
      ],
    },
  ],

  rider: [
    {
      title: "Main",
      items: [
        { label: "Requests", path: "/bookings" },
        { label: "Profile", path: "/profile" },
        { label: "Documents", path: "/documents" },
      ],
    },
  ],

  admin: [
    {
      title: "Main",
      items: [
        { label: "Dashboard", path: "/admin-dashboard" },
      ],
    },
    {
      title: "Riders",
      items: [
        { label: "Pending Approval", path: "/rider-approvals" },
        { label: "Approved Riders", path: "/approved-riders" },
        { label: "Rejected Riders", path: "/rejected-riders" },
      ],
    },
  ],
};
