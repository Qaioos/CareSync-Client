import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { AxiosError } from "axios";
import { MdAdd, MdClose } from "react-icons/md";
import { useAxiosPrivate } from "../../../Hook/RequestsWithToken/useAxiosPrivet";
import type { StrapiUser, Task } from "../../../Types/api.responses";

interface TaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (task: Task) => Promise<void>;
}

interface TaskFormData {
    Title: string;
    Room: string;
    PatientName: string;
    IsCompleted: boolean;
    Priority: Task["Priority"];
    DueTime: string;
    Description: string;
    Worker: string;
}

const initialFormData: TaskFormData = {
    Title: "",
    Room: "",
    PatientName: "",
    IsCompleted: false,
    Priority: "Normal",
    DueTime: "",
    Description: "",
    Worker: "",
};

const inputClassName =
    "w-full rounded-xl border border-[#dce9e6] bg-[#f8fcfb] px-3.5 py-2.5 text-sm text-[#163432] outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10";
const labelClassName = "mb-1.5 block text-xs font-bold text-[#365653]";

const getUsersFromResponse = (payload: unknown): StrapiUser[] => {
    if (Array.isArray(payload)) return payload as StrapiUser[];
    if (typeof payload === "object" && payload !== null) {
        const data = (payload as { data?: unknown }).data;
        if (Array.isArray(data)) return data as StrapiUser[];
    }
    return [];
};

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

const formatStaffName = (member: StrapiUser) =>
    member.FullName?.trim() || member.username;

const AddTask = ({ isOpen, onClose, onAdd }: TaskModalProps) => {
    const axiosPrivate = useAxiosPrivate();
    const [formData, setFormData] = useState(initialFormData);
    const [staff, setStaff] = useState<StrapiUser[]>([]);
    const [isLoadingStaff, setIsLoadingStaff] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isOpen) return;

        const controller = new AbortController();
        let isMounted = true;

        const loadStaff = async () => {
            setIsLoadingStaff(true);
            setError("");
            try {
                const response = await axiosPrivate.get<unknown>("/users", {
                    signal: controller.signal,
                });
                if (isMounted) {
                    setStaff(getUsersFromResponse(response.data));
                }
            } catch (requestError) {
                const axiosError = requestError as AxiosError;
                if (isMounted && axiosError.name !== "CanceledError") {
                    setError(
                        `Staff list could not be loaded: ${getErrorMessage(requestError)}`,
                    );
                }
            } finally {
                if (isMounted) setIsLoadingStaff(false);
            }
        };

        void loadStaff();
        return () => {
            isMounted = false;
            controller.abort();
        };
    }, [axiosPrivate, isOpen]);

    const handleClose = () => {
        if (isSubmitting) return;
        setFormData(initialFormData);
        setError("");
        onClose();
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");

        const worker = staff.find(
            (member) => member.documentId === formData.Worker,
        );
        if (!worker?.documentId) {
            setError("Select a valid staff member to assign this task.");
            return;
        }

        const dueTime = new Date(formData.DueTime);
        if (!Number.isFinite(dueTime.getTime())) {
            setError("Enter a valid task due time.");
            return;
        }

        const task: Task = {
            Title: formData.Title.trim(),
            Room: formData.Room.trim(),
            PatientName: formData.PatientName.trim(),
            IsCompleted: false,
            Priority: formData.Priority,
            DueTime: dueTime.toISOString(),
            Description: formData.Description.trim(),
            Worker: { connect: [worker.documentId] },
        };

        setIsSubmitting(true);
        try {
            await onAdd(task);
            setFormData(initialFormData);
            onClose();
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-70 flex items-center justify-center overflow-y-auto p-4">
                    <motion.button
                        type="button"
                        aria-label="Close task form"
                        className="fixed inset-0 bg-[#163432]/45 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                    />
                    <motion.section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-task-title"
                        className="relative z-10 my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[#dce9e6] bg-white shadow-[0_24px_70px_rgba(15,50,45,0.2)]"
                        initial={{ opacity: 0, y: 18, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.25 }}
                    >
                        <div className="flex items-start justify-between border-b border-[#e7efed] px-5 py-4 sm:px-7">
                            <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e5f5f1] text-xl text-primary-container">
                                    <MdAdd aria-hidden="true" />
                                </div>
                                <div>
                                    <h2
                                        id="create-task-title"
                                        className="text-lg font-extrabold text-[#163432]"
                                    >
                                        Assign a clinical task
                                    </h2>
                                    <p className="mt-1 text-sm text-[#7b918e]">
                                        Create a task and assign it to a team
                                        member.
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                aria-label="Close"
                                disabled={isSubmitting}
                                onClick={handleClose}
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#718783] transition hover:bg-[#f1f5f4] hover:text-[#163432] disabled:opacity-50"
                            >
                                <MdClose className="text-xl" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="max-h-[calc(100dvh-10rem)] overflow-y-auto px-5 py-5 sm:px-7"
                        >
                            {error && (
                                <div
                                    role="alert"
                                    className="mb-4 rounded-xl border border-[#f2c9c4] bg-[#fff4f2] px-4 py-3 text-sm font-medium text-[#a12b20]"
                                >
                                    {error}
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label
                                        className={labelClassName}
                                        htmlFor="task-title"
                                    >
                                        Task title
                                    </label>
                                    <input
                                        id="task-title"
                                        required
                                        maxLength={150}
                                        value={formData.Title}
                                        onChange={(event) =>
                                            setFormData((current) => ({
                                                ...current,
                                                Title: event.target.value,
                                            }))
                                        }
                                        className={inputClassName}
                                    />
                                </div>
                                <div>
                                    <label
                                        className={labelClassName}
                                        htmlFor="task-room"
                                    >
                                        Room
                                    </label>
                                    <input
                                        id="task-room"
                                        required
                                        maxLength={30}
                                        value={formData.Room}
                                        onChange={(event) =>
                                            setFormData((current) => ({
                                                ...current,
                                                Room: event.target.value,
                                            }))
                                        }
                                        className={inputClassName}
                                    />
                                </div>
                                <div>
                                    <label
                                        className={labelClassName}
                                        htmlFor="task-patient"
                                    >
                                        Patient name
                                    </label>
                                    <input
                                        id="task-patient"
                                        required
                                        maxLength={150}
                                        value={formData.PatientName}
                                        onChange={(event) =>
                                            setFormData((current) => ({
                                                ...current,
                                                PatientName: event.target.value,
                                            }))
                                        }
                                        className={inputClassName}
                                    />
                                </div>
                                <div>
                                    <label
                                        className={labelClassName}
                                        htmlFor="task-due-date"
                                    >
                                        Due time
                                    </label>
                                    <input
                                        id="task-due-date"
                                        type="datetime-local"
                                        required
                                        value={formData.DueTime}
                                        onChange={(event) =>
                                            setFormData((current) => ({
                                                ...current,
                                                DueTime: event.target.value,
                                            }))
                                        }
                                        className={inputClassName}
                                    />
                                </div>
                                <div>
                                    <label
                                        className={labelClassName}
                                        htmlFor="task-priority"
                                    >
                                        Priority
                                    </label>
                                    <select
                                        id="task-priority"
                                        value={formData.Priority}
                                        onChange={(event) =>
                                            setFormData((current) => ({
                                                ...current,
                                                Priority: event.target
                                                    .value as Task["Priority"],
                                            }))
                                        }
                                        className={inputClassName}
                                    >
                                        <option value="Normal">Normal</option>
                                        <option value="Critical_Due_Soon">
                                            Critical due soon
                                        </option>
                                    </select>
                                </div>
                                <div>
                                    <label
                                        className={labelClassName}
                                        htmlFor="task-worker"
                                    >
                                        Assigned staff
                                    </label>
                                    <select
                                        id="task-worker"
                                        required
                                        value={formData.Worker}
                                        onChange={(event) =>
                                            setFormData((current) => ({
                                                ...current,
                                                Worker: event.target.value,
                                            }))
                                        }
                                        disabled={isLoadingStaff}
                                        className={inputClassName}
                                    >
                                        <option value="" disabled>
                                            Select a team member
                                        </option>
                                        {staff.map((member) => (
                                            <option
                                                key={member.documentId || member.id}
                                                value={member.documentId || ""}
                                                disabled={!member.documentId}
                                            >
                                                {formatStaffName(member)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="sm:col-span-2">
                                    <label
                                        className={labelClassName}
                                        htmlFor="task-description"
                                    >
                                        Description
                                    </label>
                                    <textarea
                                        id="task-description"
                                        required
                                        maxLength={1000}
                                        rows={4}
                                        value={formData.Description}
                                        onChange={(event) =>
                                            setFormData((current) => ({
                                                ...current,
                                                Description: event.target.value,
                                            }))
                                        }
                                        className={`${inputClassName} resize-y`}
                                    />
                                </div>
                            </div>

                            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#edf3f1] pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={handleClose}
                                    className="rounded-xl border border-[#dce9e6] px-4 py-2.5 text-sm font-bold text-[#607774] transition hover:bg-[#f8fcfb] disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting || isLoadingStaff}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-container px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_18px_rgba(15,118,110,0.18)] transition hover:bg-[#115e59] focus:outline-none focus:ring-4 focus:ring-primary/20 disabled:cursor-wait disabled:opacity-70"
                                >
                                    <MdAdd aria-hidden="true" className="text-lg" />
                                    {isSubmitting ? "Assigning..." : "Assign task"}
                                </button>
                            </div>
                        </form>
                    </motion.section>
                </div>
            )}
        </AnimatePresence>
    );
};

export default AddTask;
