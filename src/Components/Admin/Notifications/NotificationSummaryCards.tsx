import {
    MdCheckCircleOutline,
    MdNotifications,
    MdWarning,
} from "react-icons/md";
import SummaryCard from "../Shared/SummaryCard";
import type { NotificationItem } from "../../../Types/notifications";

interface NotificationSummaryCardsProps {
    notifications: NotificationItem[];
}

const NotificationSummaryCards = ({
    notifications,
}: NotificationSummaryCardsProps) => {
    const criticalCount = notifications.filter(
        (item) => item.Situation === "Critical",
    ).length;
    const warningCount = notifications.filter(
        (item) => item.Situation === "Warning",
    ).length;
    const routineCount = notifications.filter(
        (item) => item.Situation === "Routine",
    ).length;

    return (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SummaryCard
                icon={<MdWarning />}
                label="Critical"
                value={criticalCount}
                tone="amber"
            />
            <SummaryCard
                icon={<MdNotifications />}
                label="Warnings"
                value={warningCount}
                tone="teal"
            />
            <SummaryCard
                icon={<MdCheckCircleOutline />}
                label="Routine"
                value={routineCount}
                tone="green"
            />
        </div>
    );
};

export default NotificationSummaryCards;
