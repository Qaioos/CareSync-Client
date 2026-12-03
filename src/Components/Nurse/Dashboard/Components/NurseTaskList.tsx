import { MdAccessTime } from "react-icons/md";
import type { NurseTask } from "../Data/nurseDashboard.data";

interface NurseTaskListProps {
    tasks: NurseTask[];
    isLoading: boolean;
    error: string;
    updatingTaskId: number | null;
    onToggleTask: (task: NurseTask, completed: boolean) => void;
}

const NurseTaskList = ({
    tasks,
    isLoading,
    error,
    updatingTaskId,
    onToggleTask,
}: NurseTaskListProps) => (
    <section
        className="rounded-2xl border border-[#dce9e6] bg-white p-5 shadow-[0_8px_20px_rgba(15,118,110,0.04)]"
        id="tasks"
    >
        <div className="mb-4 flex min-h-9 items-center justify-between gap-3">
            <div>
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.18em] text-primary-container">
                    Your checklist
                </span>
                <h2 className="text-lg font-bold tracking-tight text-[#163432]">
                    Upcoming tasks
                </h2>
            </div>
        </div>

        {isLoading ? (
            <p className="border-t border-[#edf3f1] py-5 text-sm text-[#7b918e]">
                Loading your assigned tasks...
            </p>
        ) : error ? (
            <p className="border-t border-[#edf3f1] py-5 text-sm text-[#b42318]" role="alert">
                {error}
            </p>
        ) : tasks.length ? (
            <div className="grid">
                {tasks.map((task) => (
                    <div
                        className="flex min-h-[72px] flex-wrap items-center gap-3 border-t border-[#edf3f1] py-3 sm:flex-nowrap"
                        key={task.documentId || task.id}
                    >
                        <input
                            type="checkbox"
                            checked={task.completed}
                            disabled={updatingTaskId === task.id}
                            onChange={(event) =>
                                onToggleTask(task, event.target.checked)
                            }
                            aria-label={`Mark ${task.title} as ${task.completed ? "incomplete" : "complete"}`}
                            className="h-4 w-4 shrink-0 accent-primary-container focus:ring-2 focus:ring-primary/20 disabled:cursor-wait"
                        />
                        <span className="grid min-w-0 flex-1 gap-1">
                            <strong
                                className={`truncate text-sm font-semibold ${
                                    task.completed
                                        ? "text-[#7b918e] line-through"
                                        : "text-[#344f4b]"
                                }`}
                            >
                                {task.title}
                            </strong>
                            <span className="truncate text-xs text-[#7b918e]">
                                {task.patientName} · Room {task.room}
                            </span>
                            {task.description && (
                                <span className="line-clamp-2 text-xs text-[#7b918e]">
                                    {task.description}
                                </span>
                            )}
                        </span>
                        <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                task.priority === "Critical_Due_Soon"
                                    ? "bg-[#fff0ed] text-[#b42318]"
                                    : "bg-[#eaf8ef] text-[#15803d]"
                            }`}
                        >
                            {task.priority === "Critical_Due_Soon"
                                ? "Urgent"
                                : "Routine"}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-[#7b918e]">
                            <MdAccessTime
                                aria-hidden="true"
                                className="text-base"
                            />
                            {task.time}
                        </span>
                        <span
                            className={`shrink-0 text-[10px] font-semibold ${
                                task.completed
                                    ? "text-[#15803d]"
                                    : "text-[#7b918e]"
                            }`}
                        >
                            {task.completed ? "Done" : "Pending"}
                        </span>
                    </div>
                ))}
            </div>
        ) : (
            <p className="border-t border-[#edf3f1] py-5 text-sm text-[#7b918e]">
                No tasks have been assigned to you yet.
            </p>
        )}

        <a
            className="mt-3 flex items-center justify-between border-t border-[#edf3f1] pt-4 text-sm font-bold text-primary-container transition hover:text-[#115e59]"
            href="#request-admin"
        >
            Need help? Send a request <span aria-hidden="true">&rarr;</span>
        </a>
    </section>
);

export default NurseTaskList;
