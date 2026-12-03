export interface UserRole {
    id: number;
    name: string;
    description: string;
    type: string;
    createdAt: string;
    updatedAt: string;
}
export interface StrapiMedia {
    id: number;
    documentId?: string;
    url: string;
    alternativeText?: string | null;
    formats?: Record<string, { url: string }>;
}

export type StrapiMediaValue =
    | StrapiMedia
    | { data: StrapiMedia | null }
    | null;

export interface StrapiUser {
    id: number;
    documentId: string;
    username: string;
    email: string;
    provider: string;
    confirmed: boolean;
    blocked: boolean;
    createdAt: string;
    updatedAt: string;
    publishedAt: string;
    // Response
    Department: string | null;
    FullName: string | null;
    IsAvailabale: boolean | null;
    Title_Degree: string | null;
    Unit_Floor: string | null;
    Avatar?: StrapiMediaValue;
    // populate=role
    role?: UserRole;
}

//(Auth Response)
export interface AuthResponse {
    jwt: string;
    user: StrapiUser;
}

// apiData for Nurse_Coverage

export interface NurseCoverage {
    time?: string;
    nurses?: number;
    patients?: number;
}

export type ClinicalRequestType =
    | "Code_Blue"
    | "Call_Out"
    | "Shift_Swap"
    | "Equipment_Failure";
export type ClinicalSituation = "Critical" | "Warning" | "Routine";

export interface CreateClinicalRequest {
    RequestType: ClinicalRequestType;
    Details: string;
    Situation: ClinicalSituation;
    Room_Number: number;
}

export interface Requests {
    Details: string;
    RequestType: ClinicalRequestType;
    Room_Number: number;
    Situation: ClinicalSituation;
    Sender?: StrapiUser | null;
    createdAt: string;
    documentId: string;
    id: number;
    publishedAt: string;
    updatedAt: string;
}

export interface Department {
    ActiveBeds: number;
    Situation: string;
    TotalBeds: number;
    createdAt: string;
    documentId: string;
    id: number;
    publishedAt: string;
    updatedAt: string;
    WaitingCount?: number;
}

export interface Requests {
    departmenticu: {
        data: [Department];
    };
    departmentmAG_Sug: {
        data: [Department];
    };
    departmenticu_Emrg: {
        data: [Department];
    };
}

export interface Task {
    id?: number;
    documentId?: string;
    Title: string;
    Room: string;
    PatientName: string;
    IsCompleted: boolean;
    Priority: "Critical_Due_Soon" | "Normal";
    DueTime: string;
    Description: string;
    Worker?: {
        connect: string[];
    };
}