import type { Task } from "../../Types/api.responses";
import { useAxiosPrivate } from "../../Hook/RequestsWithToken/useAxiosPrivet";
import { useState } from "react";
import type { AxiosError } from "axios";

const useAddTask = () => {
    const axiosPrivate = useAxiosPrivate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const addTask = async (taskData: Task) => {
        setIsLoading(true);
        setError("");
        try {
            const response = await axiosPrivate.post("/tasks", {
                data: taskData,
            });
            return response.data;
        } catch (requestError) {
            const axiosError = requestError as AxiosError<{
                error?: { message?: string };
                message?: string;
            }>;
            const message =
                axiosError.response?.data?.error?.message ||
                axiosError.response?.data?.message ||
                axiosError.message;
            setError(message);
            throw requestError;
        } finally {
            setIsLoading(false);
        }
    };

    return { addTask, isLoading, error };
};

export default useAddTask;
