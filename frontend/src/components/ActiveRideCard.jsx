import { DescriptionList, StatusBadge } from "./index";

export default function ActiveRideCard({ booking }) {
    return (
       <DescriptionList
            items={[
                { label: "Pickup address", value: booking.pickup_address },
                { label: "Destination", value: booking.destination_address },
                { label: "Fare", value: booking.estimated_fare },
                { label: "Status", value: <StatusBadge status={booking.status} /> },
            ]}
        />
    );
}
