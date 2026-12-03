import { useState, type FormEvent } from "react";
import type { AxiosError } from "axios";
import { MdSend } from "react-icons/md";
import { useAxiosPrivate } from "../../../../Hook/RequestsWithToken/useAxiosPrivet";
import type {
    ClinicalRequestType,
    ClinicalSituation,
    CreateClinicalRequest,
} from "../../../../Types/api.responses";

const requestTypes: { value: ClinicalRequestType; label: string }[] = [
    { value: "Code_Blue", label: "Code Blue" },
    { value: "Call_Out", label: "Call Out" },
    { value: "Shift_Swap", label: "Shift Swap" },
    { value: "Equipment_Failure", label: "Equipment Failure" },
];

const situations: { value: ClinicalSituation; label: string }[] = [
    { value: "Critical", label: "Critical" },
    { value: "Warning", label: "Warning" },
    { value: "Routine", label: "Routine" },
];

const inputClassName =
    "w-full rounded-xl border border-[#dce9e6] bg-[#f8fcfb] px-3.5 py-2.5 text-sm text-[#163432] outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10";
const labelClassName = "mb-1.5 block text-xs font-bold text-[#365653]";

const getErrorMessage = (error: unknown) => {
    const axiosError = error as AxiosError<{
        error?: { message?: string };
        message?: string;
    }>;
    return (
        axiosError.response?.data?.error?.message ||
        axiosError.response?.data?.message ||
        axiosError.message
    );
};

const NurseRequestForm = () => {
    const axiosPrivate = useAxiosPrivate();
    const [requestType, setRequestType] = useState<ClinicalRequestType | "">("");
    const [situation, setSituation] = useState<ClinicalSituation | "">("");
    const [roomNumber, setRoomNumber] = useState("");
    const [details, setDetails] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedback, setFeedback] = useState<{
        type: "success" | "error";
        message: string;
    } | null>(null);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFeedback(null);

        const parsedRoomNumber = Number(roomNumber);
        if (!Number.isInteger(parsedRoomNumber) || parsedRoomNumber <= 0) {
            setFeedback({
                type: "error",
                message: "Enter a valid room number.",
            });
            return;
        }

        if (!requestType || !situation || !details.trim()) {
            setFeedback({
                type: "error",
                message: "Complete all fields before sending the request.",
            });
            return;
        }

        const request: CreateClinicalRequest = {
            RequestType: requestType,
            Details: details.trim(),
            Situation: situation,
            Room_Number: parsedRoomNumber,
        };

        setIsSubmitting(true);
        try {
            await axiosPrivate.post("/requests", { data: request });
            setRequestType("");
            setSituation("");
            setRoomNumber("");
            setDetails("");
            setFeedback({
                type: "success",
                message: "Your request was sent to the administrator.",
            });
        } catch (error) {
            setFeedback({
                type: "error",
                message: `The request could not be sent: ${getErrorMessage(error)}`,
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section
            className="rounded-2xl border border-[#dce9e6] bg-white p-5 shadow-[0_8px_20px_rgba(15,118,110,0.04)]"
            id="request-admin"
        >
            <div className="mb-4">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.18em] text-primary-container">
                    Contact the administrator
                </span>
                <h2 className="text-lg font-bold tracking-tight text-[#163432]">
                    Send a clinical request
                </h2>
                <p className="mt-1 text-sm leading-6 text-[#607774]">
                    Report an urgent situation, operational issue, or shift
                    request.
                </p>
            </div>

            <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
                <label>
                    <span className={labelClassName}>Request type</span>
                    <select
                        className={inputClassName}
                        value={requestType}
                        onChange={(event) =>
                            setRequestType(
                                event.target.value as ClinicalRequestType | "",
                            )
                        }
                        required
                    >
                        <option value="" disabled>
                            Select request type
                        </option>
                        {requestTypes.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    <span className={labelClassName}>Situation</span>
                    <select
                        className={inputClassName}
                        value={situation}
                        onChange={(event) =>
                            setSituation(
                                event.target.value as ClinicalSituation | "",
                            )
                        }
                        required
                    >
                        <option value="" disabled>
                            Select severity
                        </option>
                        {situations.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    <span className={labelClassName}>Room number</span>
                    <input
                        className={inputClassName}
                        type="number"
                        min="1"
                        step="1"
                        value={roomNumber}
                        onChange={(event) => setRoomNumber(event.target.value)}
                        placeholder="e.g. 302"
                        required
                    />
                </label>

                <label className="sm:col-span-2">
                    <span className={labelClassName}>Details</span>
                    <textarea
                        className={`${inputClassName} min-h-24 resize-y`}
                        value={details}
                        onChange={(event) => setDetails(event.target.value)}
                        placeholder="Describe the situation and support needed"
                        maxLength={2000}
                        required
                    />
                </label>

                {feedback && (
                    <p
                        className={`sm:col-span-2 rounded-xl px-3.5 py-2.5 text-sm ${
                            feedback.type === "success"
                                ? "bg-[#eaf8ef] text-[#166534]"
                                : "bg-[#fff0ed] text-[#b42318]"
                        }`}
                        role={feedback.type === "error" ? "alert" : "status"}
                    >
                        {feedback.message}
                    </p>
                )}

                <div className="sm:col-span-2">
                    <button
                        className="inline-flex items-center gap-2 rounded-xl bg-primary-container px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                        type="submit"
                        disabled={isSubmitting}
                    >
                        <MdSend aria-hidden="true" />
                        {isSubmitting
                            ? "Sending request..."
                            : "Send to administrator"}
                    </button>
                </div>
            </form>
        </section>
    );
};

export default NurseRequestForm;
