import { useCallback, useEffect, useState } from "react";
import type { StrapiUser, Task } from "../../Types/api.responses";
import { useAxiosPrivate } from "../../Hook/RequestsWithToken/useAxiosPrivet";
import type { NurseTask } from "../../Components/Nurse/Dashboard/Data/nurseDashboard.data";
import type { AxiosError } from "axios";

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null;

const getTaskRecords = (payload: unknown): Record<string, unknown>[] => {
    const data = Array.isArray(payload)
        ? payload
        : isRecord(payload) && Array.isArray(payload.data)
          ? payload.data
          : [];

    return data.flatMap((item) => {
        if (!isRecord(item)) return [];
        const attributes = isRecord(item.attributes) ? item.attributes : item;
        return [
            {
                ...attributes,
                id: item.id ?? attributes.id,
                documentId: item.documentId ?? attributes.documentId,
            },
        ];
    });
};

const toNurseTask = (record: Record<string, unknown>): NurseTask | null => {
    const id = Number(record.id);
    if (!Number.isFinite(id) || typeof record.Title !== "string") {
        return null;
    }

    const dueDateValue = typeof record.DueTime === "string" ? record.DueTime : "";
    const dueDate = dueDateValue ? new Date(dueDateValue) : null;
    const formattedTime =
        dueDate && Number.isFinite(dueDate.getTime())
            ? new Intl.DateTimeFormat("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
              }).format(dueDate)
            : "No due date";

    return {
        id,
        documentId:
            typeof record.documentId === "string" ? record.documentId : undefined,
        title: record.Title,
        room: typeof record.Room === "string" ? record.Room : "",
        patientName:
            typeof record.PatientName === "string" ? record.PatientName : "",
        description:
            typeof record.Description === "string" ? record.Description : "",
        time: formattedTime,
        priority:
            record.Priority === "Critical_Due_Soon"
                ? "Critical_Due_Soon"
                : "Normal",
        completed: record.IsCompleted === true,
    };
};

const getApiErrorMessage = (error: unknown) => {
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

export const useNurseWorkflow = (nurse: StrapiUser | null) => {
    const axiosPrivate = useAxiosPrivate();
    const [tasks, setTasks] = useState<NurseTask[]>([]);
    const [isLoadingTasks, setIsLoadingTasks] = useState(true);
    const [tasksError, setTasksError] = useState("");
    const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        let isMounted = true;

        const loadTasks = async () => {
            if (!nurse) {
                setTasks([]);
                setTasksError("Unable to identify your nurse account.");
                setIsLoadingTasks(false);
                return;
            }

            setIsLoadingTasks(true);
            setTasksError("");

            try {
                const query = new URLSearchParams({
                    "filters[Worker][documentId][$eq]": nurse.documentId,
                    populate: "Worker",
                    "sort[0]": "DueTime:asc",
                });
                const response = await axiosPrivate.get<unknown>(
                    `/tasks?${query.toString()}`,
                    { signal: controller.signal },
                );
                const nextTasks = getTaskRecords(response.data)
                    .sort((first, second) => {
                        const firstDate = new Date(
                            String(first.DueTime || ""),
                        ).getTime();
                        const secondDate = new Date(
                            String(second.DueTime || ""),
                        ).getTime();
                        return (
                            (Number.isFinite(firstDate) ? firstDate : Infinity) -
                            (Number.isFinite(secondDate)
                                ? secondDate
                                : Infinity)
                        );
                    })
                    .map(toNurseTask)
                    .filter((task): task is NurseTask => task !== null);

                if (isMounted) setTasks(nextTasks);
            } catch (error) {
                if (isMounted && !controller.signal.aborted) {
                    setTasksError(
                        `Could not load assigned tasks: ${getApiErrorMessage(error)}`,
                    );
                }
            } finally {
                if (isMounted) setIsLoadingTasks(false);
            }
        };

        void loadTasks();

        return () => {
            isMounted = false;
            controller.abort();
        };
    }, [axiosPrivate, nurse]);

    const updateTaskCompletion = useCallback(
        async (task: NurseTask, completed: boolean) => {
            const taskId = task.documentId || task.id;
            setUpdatingTaskId(task.id);

            try {
                const updates: Pick<Task, "IsCompleted"> = {
                    IsCompleted: completed,
                };
                await axiosPrivate.put(`/tasks/${taskId}`, {
                    data: updates,
                });
                setTasks((currentTasks) =>
                    currentTasks.map((currentTask) =>
                        currentTask.id === task.id
                            ? { ...currentTask, completed }
                            : currentTask,
                    ),
                );
            } catch (error) {
                throw new Error(getApiErrorMessage(error), { cause: error });
            } finally {
                setUpdatingTaskId(null);
            }
        },
        [axiosPrivate],
    );

    return {
        tasks,
        isLoadingTasks,
        tasksError,
        updatingTaskId,
        updateTaskCompletion,
    };
};
