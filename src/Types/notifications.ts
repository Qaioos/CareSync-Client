import type {
    ClinicalRequestType,
    ClinicalSituation,
} from "./api.responses";

export type NotificationSeverity = ClinicalSituation;
export type NotificationType = ClinicalRequestType;

export interface NotificationItem {
    id: number;
    documentId: string;
    Details?: string | null;
    RequestType: NotificationType;
    Room_Number?: number | null;
    Situation: NotificationSeverity;
    Sender?: {
        FullName?: string | null;
        username?: string;
    } | null;
    publishedAt?: string;
    createdAt: string;
    updatedAt: string;
}
