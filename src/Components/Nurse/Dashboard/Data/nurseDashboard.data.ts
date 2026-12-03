export interface NurseTask {
    id: number;
    documentId?: string;
    title: string;
    room: string;
    patientName: string;
    description: string;
    time: string;
    priority: "Critical_Due_Soon" | "Normal";
    completed: boolean;
}

export type PatientStatus = "Stable" | "Review" | "Attention";

export interface AssignedPatient {
    id: number;
    name: string;
    room: string;
    status: PatientStatus;
    nextCheck: string;
}

export const assignedPatients: AssignedPatient[] = [
    {
        id: 1,
        name: "John Doe",
        room: "302",
        status: "Stable",
        nextCheck: "09:30 AM",
    },
    {
        id: 2,
        name: "Alice Johnson",
        room: "304",
        status: "Attention",
        nextCheck: "09:45 AM",
    },
    {
        id: 3,
        name: "Mary Smith",
        room: "305",
        status: "Stable",
        nextCheck: "10:15 AM",
    },
    {
        id: 4,
        name: "Robert Wilson",
        room: "307",
        status: "Review",
        nextCheck: "10:30 AM",
    },
];
