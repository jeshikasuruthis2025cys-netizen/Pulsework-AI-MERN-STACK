import openai from "../config/openai.js";

const getDemoResponse = (message, tasks) => {
    const workspaceTasks = Array.isArray(tasks) ? tasks : [];
    const normalizedMessage = message.trim().toLowerCase();
    const taskCount = workspaceTasks.length;
    const openTasks = workspaceTasks.filter(task => task.status !== "Completed");
    const taskNames = workspaceTasks
        .map(task => task.title)
        .filter(title => typeof title === "string" && title.trim());

    if (/^(hi|hello|hey|good morning|good afternoon)[!. ]*$/.test(normalizedMessage)) {
        return "Hi! I can help review the tasks included in your workspace. Try asking which task to prioritize, what is due, or how task management works.";
    }

    if (/assign|assignment/.test(normalizedMessage) && /project|task|team|member|person/.test(normalizedMessage)) {
        return "The current dashboard lets you create tasks with a title, description, priority, status, and due date. It does not currently provide a project assignment or assignee selector, so you cannot assign a project from this screen.";
    }

    if (/project/.test(normalizedMessage)) {
        return "This workspace currently manages tasks rather than separate projects. You can create and track tasks from the dashboard, but there is no project-management or project-assignment screen in the current app.";
    }

    if (/how (do i|can i) (create|add)|create (a )?task|add (a )?task/.test(normalizedMessage)) {
        return "From the dashboard, choose the option to create a task, enter its title and optional description, set its priority, status, and due date, then save. The current task form does not include project or assignee fields.";
    }

    if (/how many|count|number of/.test(normalizedMessage) && /task|todo/.test(normalizedMessage)) {
        return `There ${taskCount === 1 ? "is" : "are"} ${taskCount} task${taskCount === 1 ? "" : "s"} in the workspace context sent with your message.`;
    }

    if (/list|show|what are|which/.test(normalizedMessage) && /task|todo/.test(normalizedMessage)) {
        return taskNames.length
            ? `Tasks in your workspace: ${taskNames.join(", ")}.`
            : "There are no task titles in the workspace context sent with your message.";
    }

    if (/due|deadline|overdue/.test(normalizedMessage)) {
        const datedTasks = workspaceTasks.filter(task => task.dueDate);
        if (!datedTasks.length) {
            return "I don't see any due dates in the task context sent with your message.";
        }

        return `Tasks with due dates: ${datedTasks
            .map(task => `${task.title || "Untitled task"} (${new Date(task.dueDate).toLocaleDateString()})`)
            .join(", ")}.`;
    }

    if (/priorit|what.*next|focus|today|start/.test(normalizedMessage)) {
        const nextTask = openTasks.find(task => task.priority === "High") || openTasks[0];
        return nextTask
            ? `A good next task is "${nextTask.title}". It is ${nextTask.priority || "Medium"} priority and currently ${nextTask.status || "To Do"}.`
            : "There are no open tasks in the workspace context sent with your message.";
    }

    if (/plan|schedule|week/.test(normalizedMessage)) {
        return openTasks.length
            ? `You have ${openTasks.length} open task${openTasks.length === 1 ? "" : "s"}: ${openTasks.map(task => task.title).filter(Boolean).join(", ")}. Start with the highest-priority item, then schedule the remaining work around its due dates.`
            : "You have no open tasks in the workspace context sent with your message.";
    }

    return "I’m running in demo mode, so I can answer common questions using the task details provided, but I can’t generate an open-ended AI answer right now. Try asking about your tasks, priorities, due dates, or how to create a task. For open-ended answers, turn off AI_DEMO_MODE and configure a valid OpenAI API key.";
};

export const workspaceChat = async (req, res) => {
    try {
        const { message, history = [], tasks = [] } = req.body;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                success: false,
                message: "Please enter a message."
            });
        }

        const taskContext = JSON.stringify(tasks.slice(0, 50));
        const demoMode = process.env.AI_DEMO_MODE === "true";

        if (demoMode || !openai) {
            return res.status(200).json({
                success: true,
                answer: getDemoResponse(message.trim(), tasks)
            });
        }

        const response = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || "gpt-4.1-mini",

            messages: [
                {
                    role: "system",
                    content: `You are PulseWorks AI, an enterprise workspace assistant.
                    Help users understand tasks and workspace activities.
                    Workspace tasks: ${taskContext}
                    Never claim you changed or created a task.`
                },

                ...history.slice(-10)
                    .filter(item =>
                        ["user", "assistant", "model"].includes(item.role) &&
                        (typeof item.content === "string" || typeof item.text === "string")
                    )
                    .map(item => ({
                        role: item.role === "model" ? "assistant" : item.role,
                        content: typeof item.content === "string"
                            ? item.content
                            : item.text
                    })),

                {
                    role: "user",
                    content: message.trim()
                }
            ],

            max_tokens: 1000
        });

        return res.status(200).json({
            success: true,
            answer: response.choices[0].message.content
        });

    } catch (error) {
        console.error("OpenAI Error:", error.message);

        const unavailableForCredits =
            error?.status === 429 ||
            error?.code === "insufficient_quota" ||
            error?.code === "rate_limit_exceeded";

        if (unavailableForCredits) {
            return res.status(200).json({
                success: true,
                answer: getDemoResponse(req.body?.message?.trim() || "", req.body?.tasks || [])
            });
        }

        return res.status(500).json({
            success: false,
            message: "AI assistant is currently unavailable."
        });
    }
};