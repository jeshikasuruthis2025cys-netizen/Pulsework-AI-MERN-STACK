import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    LogOut,
    Plus,
    FileText,
    Clock,
    CircleAlert,
    CircleCheck,
    Search,
    Paperclip,
    X,
    LoaderCircle,
    Pencil,
    Trash2,
    CalendarDays,
    Image as ImageIcon,
    FolderOpen,
    Download,
    ExternalLink
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../App";
import AIChatbox from "../components/AIChatbox";

import "./Dashboard.css";
import "./DashboardAttachments.css";

/* =========================================
   CONFIGURATION
========================================= */

const MAX_FILE_SIZE = 100 * 1024 * 1024;
const MAX_FILES = 20;

const emptyForm = {
    title: "",
    description: "",
    priority: "Medium",
    status: "To Do",
    dueDate: "",
    attachments: []
};

const getTaskId = (task) => task?._id || task?.id;

const getErrorMessage = (error) => {
    return (
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong. Please try again."
    );
};

const formatDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const getDateInputValue = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    const year = parsedDate.getFullYear();
    const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
    const day = String(parsedDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const formatFileSize = (bytes) => {
    if (!bytes) return "";

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/* =========================================
   DASHBOARD COMPONENT
========================================= */

function Dashboard() {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState(emptyForm);
    const [selectedFiles, setSelectedFiles] = useState([]);

    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState("");

    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");

    /* =====================================
       FETCH TASKS
    ===================================== */

    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/tasks");

            setTasks(response.data.tasks || []);

        } catch (err) {
            console.error("FETCH TASKS ERROR:", err);
            setError(getErrorMessage(err));

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    /* =====================================
       LOGOUT
    ===================================== */

    const handleLogout = async () => {
        await logout();
        localStorage.removeItem("pulseworks_token");
        localStorage.removeItem("pulseworks_refresh_token");
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
    };

    /* =====================================
       OPEN ADD TASK MODAL
    ===================================== */

    const openAddTask = () => {
        setEditingId(null);
        setForm({ ...emptyForm, attachments: [] });
        setSelectedFiles([]);
        setError("");
        setUploadProgress("");
        setModalOpen(true);
    };

    /* =====================================
       OPEN EDIT TASK MODAL
    ===================================== */

    const openEditTask = (task) => {
        setEditingId(getTaskId(task));

        setForm({
            title: task.title || "",
            description: task.description || "",
            priority: task.priority || "Medium",
            status: task.status || "To Do",
            dueDate: getDateInputValue(task.dueDate),
            attachments: task.attachments || []
        });

        setSelectedFiles([]);
        setError("");
        setUploadProgress("");
        setModalOpen(true);
    };

    /* =====================================
       CLOSE MODAL
    ===================================== */

    const closeModal = () => {
        if (uploading) return;

        setModalOpen(false);
        setEditingId(null);
        setForm({ ...emptyForm });
        setSelectedFiles([]);
        setError("");
        setUploadProgress("");
    };

    /* =====================================
       FORM INPUT CHANGE
    ===================================== */

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    /* =====================================
       SELECT FILES
    ===================================== */

    const handleFileSelect = (event) => {
        const files = Array.from(event.target.files || []);

        setError("");

        setSelectedFiles((previous) => {
            const updatedFiles = [...previous];

            for (const file of files) {

                if (file.size > MAX_FILE_SIZE) {
                    setError(
                        `${file.name} exceeds the 100 MB per-file limit.`
                    );
                    continue;
                }

                const duplicate = updatedFiles.some(
                    (existing) =>
                        existing.name === file.name &&
                        existing.size === file.size &&
                        existing.lastModified === file.lastModified
                );

                if (!duplicate) {
                    updatedFiles.push(file);
                }
            }

            if (updatedFiles.length > MAX_FILES) {
                setError(`You can select up to ${MAX_FILES} files.`);
                return previous;
            }

            return updatedFiles;
        });

        event.target.value = "";
    };

    /* =====================================
       REMOVE SELECTED FILE
    ===================================== */

    const removeSelectedFile = (index) => {
        setSelectedFiles((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    /* =====================================
       REMOVE EXISTING ATTACHMENT
    ===================================== */

    const removeExistingAttachment = (index) => {
        setForm((previous) => ({
            ...previous,
            attachments: previous.attachments.filter(
                (_, i) => i !== index
            )
        }));
    };

    /* =====================================
       UPLOAD FILES
    ===================================== */

    const uploadSelectedFiles = async () => {

        if (selectedFiles.length === 0) {
            return [];
        }

        const formData = new FormData();

        selectedFiles.forEach((file) => {
            formData.append("files", file, file.name);
        });

        setUploadProgress(
            `Uploading ${selectedFiles.length} file(s)...`
        );

        try {

            const response = await API.post(
                "/upload",
                formData,
                {
                    onUploadProgress: (progressEvent) => {

                        if (!progressEvent.total) return;

                        const percentage = Math.round(
                            (progressEvent.loaded * 100) /
                            progressEvent.total
                        );

                        setUploadProgress(
                            `Uploading files: ${percentage}%`
                        );
                    }
                }
            );

            const uploadedFiles = response.data.files || [];

            if (
                !response.data.success ||
                uploadedFiles.length !== selectedFiles.length
            ) {
                throw new Error(
                    response.data.message ||
                    "Some files could not be uploaded."
                );
            }

            return uploadedFiles.map((file) => ({
                fileName: file.originalName || file.fileName,
                fileUrl: file.fileUrl,
                publicId: file.publicId,

                fileType: file.mimeType?.startsWith("image/")
                    ? "image"
                    : "document",

                format: file.format || "",
                size: file.size || 0,
                mimeType: file.mimeType || ""
            }));

        } catch (uploadError) {

            console.error(
                "UPLOAD ERROR:",
                uploadError.response?.data || uploadError
            );

            throw new Error(getErrorMessage(uploadError));
        }
    };

    /* =====================================
       SAVE TASK
    ===================================== */

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setUploadProgress("");

        if (!form.title.trim()) {
            setError("Please enter a task title.");
            return;
        }

        try {

            setUploading(true);

            // STEP 1: Upload new attachments.

            const newAttachments = await uploadSelectedFiles();

            // STEP 2: Combine old and new attachments.

            const allAttachments = [
                ...form.attachments,
                ...newAttachments
            ];

            // STEP 3: Prepare task information.

            const taskData = {
                title: form.title.trim(),
                description: form.description.trim(),
                priority: form.priority,
                status: form.status,
                dueDate: form.dueDate || null,
                attachments: allAttachments
            };

            // STEP 4: Create or update task.

            if (editingId) {

                await API.put(
                    `/tasks/${editingId}`,
                    taskData
                );

            } else {

                await API.post(
                    "/tasks",
                    taskData
                );

            }

            // STEP 5: Reset and refresh.

            setModalOpen(false);
            setEditingId(null);
            setForm({ ...emptyForm });
            setSelectedFiles([]);
            setUploadProgress("");

            await fetchTasks();

        } catch (err) {

            console.error("SAVE TASK ERROR:", err);
            setError(getErrorMessage(err));

        } finally {
            setUploading(false);
        }
    };

    /* =====================================
       DELETE TASK
    ===================================== */

    const deleteTask = async (taskId) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {

            await API.delete(`/tasks/${taskId}`);

            setTasks((previous) =>
                previous.filter(
                    (task) => getTaskId(task) !== taskId
                )
            );

        } catch (err) {

            console.error("DELETE TASK ERROR:", err);
            setError(getErrorMessage(err));

        }
    };

    /* =====================================
       DASHBOARD STATISTICS
    ===================================== */

    const totalTasks = tasks.length;

    const pendingTasks = tasks.filter(
        (task) => task.status === "To Do"
    ).length;

    const inProgressTasks = tasks.filter(
        (task) => task.status === "In Progress"
    ).length;

    const completedTasks = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    /* =====================================
       SEARCH AND FILTER
    ===================================== */

    const filteredTasks = useMemo(() => {

        return tasks.filter((task) => {

            const searchText = search.toLowerCase();

            const matchesSearch =
                task.title?.toLowerCase().includes(searchText) ||
                task.description?.toLowerCase().includes(searchText);

            const matchesStatus =
                filterStatus === "All" ||
                task.status === filterStatus;

            return matchesSearch && matchesStatus;
        });

    }, [tasks, search, filterStatus]);

    /* =====================================
       STATUS CLASS
    ===================================== */

    const getStatusClass = (status) => {

        if (status === "Completed") return "completed";

        if (status === "In Progress") return "in-progress";

        return "to-do";
    };

    /* =====================================
       RENDER DASHBOARD
    ===================================== */

    return (

        <div className="dashboard-layout">

            {/* SIDEBAR */}

            <aside className="dashboard-sidebar">

                <div className="dashboard-brand">

                    <div className="brand-icon">
                        <LayoutDashboard size={23} />
                    </div>

                    <div>
                        <h2>PulseWorks AI</h2>
                        <span>Secure Workspace</span>
                    </div>

                </div>

                <nav className="sidebar-nav">

                    <button
                        type="button"
                        className="sidebar-link active"
                    >
                        <LayoutDashboard size={19} />
                        Dashboard
                    </button>

                </nav>

                <button
                    className="sidebar-logout"
                    onClick={handleLogout}
                >
                    <LogOut size={19} />
                    Logout
                </button>

            </aside>

            {/* MAIN CONTENT */}

            <main className="dashboard-main">

                {/* HEADER */}

                <header className="dashboard-header">

                    <div>
                        <h1>Dashboard</h1>

                        <p>
                            Manage your workspace and track your team's progress.
                        </p>
                    </div>

                    <button
                        className="add-task-button"
                        onClick={openAddTask}
                    >
                        <Plus size={18} />
                        Add Task
                    </button>

                </header>

                {error && !modalOpen && (

                    <div className="dashboard-error">
                        {error}
                    </div>

                )}

                {/* WELCOME BANNER */}

                <section className="welcome-banner">

                    <div>
                        <span>YOUR WORKSPACE</span>

                        <h2>Welcome to PulseWorks AI!</h2>

                        <p>
                            Organize your work, manage tasks and track your team's progress.
                        </p>
                    </div>

                    <LayoutDashboard size={65} />

                </section>

                {/* STATISTICS */}

                <section className="dashboard-stats">

                    <div className="stat-card">

                        <div className="stat-icon">
                            <FileText size={22} />
                        </div>

                        <span>Total Tasks</span>
                        <h2>{totalTasks}</h2>

                    </div>

                    <div className="stat-card">

                        <div className="stat-icon">
                            <Clock size={22} />
                        </div>

                        <span>Pending Tasks</span>
                        <h2>{pendingTasks}</h2>

                    </div>

                    <div className="stat-card">

                        <div className="stat-icon">
                            <CircleAlert size={22} />
                        </div>

                        <span>In Progress</span>
                        <h2>{inProgressTasks}</h2>

                    </div>

                    <div className="stat-card">

                        <div className="stat-icon">
                            <CircleCheck size={22} />
                        </div>

                        <span>Completed</span>
                        <h2>{completedTasks}</h2>

                    </div>

                </section>

                {/* TASK PANEL */}

                <section className="tasks-panel">

                    <div className="panel-heading">

                        <h2>My Tasks</h2>

                        <p>
                            Manage and track your tasks.
                        </p>

                    </div>

                    {/* SEARCH AND FILTER */}

                    <div className="task-toolbar">

                        <div className="task-search">

                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />

                        </div>

                        <select
                            value={filterStatus}
                            onChange={(event) =>
                                setFilterStatus(event.target.value)
                            }
                        >

                            <option value="All">All Tasks</option>
                            <option value="To Do">To Do</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>

                        </select>

                    </div>

                    {/* TASK LIST */}

                    {loading ? (

                        <div className="empty-state">

                            <LoaderCircle
                                size={30}
                                className="loading-icon"
                            />

                            <p>Loading your tasks...</p>

                        </div>

                    ) : filteredTasks.length === 0 ? (

                        <div className="empty-state">

                            <FolderOpen size={42} />

                            <h3>No tasks found</h3>

                            <p>
                                Create your first task to get started.
                            </p>

                            <button
                                className="add-task-button"
                                onClick={openAddTask}
                            >
                                <Plus size={17} />
                                Create Task
                            </button>

                        </div>

                    ) : (

                        <div className="task-list">

                            {filteredTasks.map((task) => {

                                const taskId = getTaskId(task);

                                return (

                                    <article
                                        className="task-card"
                                        key={taskId}
                                    >

                                        {/* TASK HEADER */}

                                        <div className="task-card-top">

                                            <div>

                                                <h3>{task.title}</h3>

                                                <p>
                                                    {task.description ||
                                                        "No description provided."}
                                                </p>

                                            </div>

                                            <div className="task-actions">

                                                <button
                                                    type="button"
                                                    title="Edit task"
                                                    onClick={() =>
                                                        openEditTask(task)
                                                    }
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    title="Delete task"
                                                    onClick={() =>
                                                        deleteTask(taskId)
                                                    }
                                                >
                                                    <Trash2 size={16} />
                                                </button>

                                            </div>

                                        </div>

                                        {/* STATUS AND PRIORITY */}

                                        <div className="task-meta">

                                            <span
                                                className={`task-status ${getStatusClass(task.status)}`}
                                            >
                                                {task.status}
                                            </span>

                                            <span
                                                className={`task-priority ${(task.priority || "Medium").toLowerCase()}`}
                                            >
                                                {task.priority || "Medium"} Priority
                                            </span>

                                            {task.dueDate && (

                                                <span className="task-status">

                                                    <CalendarDays
                                                        size={12}
                                                        style={{
                                                            display: "inline",
                                                            marginRight: 4
                                                        }}
                                                    />

                                                    {formatDate(task.dueDate)}

                                                </span>

                                            )}

                                        </div>

                                        {/* ATTACHMENTS */}

                                        {task.attachments?.length > 0 && (

                                            <div className="task-attachments">

                                                <strong>
                                                    <Paperclip size={15} />
                                                    Attachments ({task.attachments.length})
                                                </strong>

                                                <div className="task-attachment-list">

                                                    {task.attachments.map(
                                                        (attachment, index) => (

                                                            <div
                                                                className="task-attachment-item"
                                                                key={
                                                                    attachment._id ||
                                                                    attachment.publicId ||
                                                                    index
                                                                }
                                                            >

                                                                <a
                                                                    href={attachment.fileUrl}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    title={attachment.fileName}
                                                                >

                                                                    {attachment.fileType === "image" ? (

                                                                        <img
                                                                            src={attachment.fileUrl}
                                                                            alt={attachment.fileName}
                                                                        />

                                                                    ) : (

                                                                        <FileText size={23} />

                                                                    )}

                                                                    <span>
                                                                        {attachment.fileName}
                                                                    </span>

                                                                </a>

                                                                <a
                                                                    href={attachment.fileUrl}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    title="Open attachment"
                                                                >
                                                                    <ExternalLink size={15} />
                                                                </a>

                                                            </div>

                                                        )
                                                    )}

                                                </div>

                                            </div>

                                        )}

                                    </article>

                                );

                            })}

                        </div>

                    )}

                </section>

                <AIChatbox tasks={tasks} />

            </main>

            {/* =================================
                ADD / EDIT TASK MODAL
            ================================= */}

            {modalOpen && (

                <div
                    className="modal-overlay"
                    onMouseDown={(event) => {

                        if (
                            event.target === event.currentTarget &&
                            !uploading
                        ) {
                            closeModal();
                        }

                    }}
                >

                    <div className="task-modal">

                        {/* MODAL HEADER */}

                        <div className="modal-header">

                            <div>

                                <h2>
                                    {editingId
                                        ? "Update Task"
                                        : "Create New Task"}
                                </h2>

                                <p>
                                    Add task details and attachments.
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={uploading}
                            >
                                <X size={19} />
                            </button>

                        </div>

                        {/* FORM */}

                        <form onSubmit={handleSubmit}>

                            {/* TITLE */}

                            <div className="form-group">

                                <label htmlFor="task-title">
                                    Task Title *
                                </label>

                                <input
                                    id="task-title"
                                    type="text"
                                    name="title"
                                    placeholder="Enter task title..."
                                    value={form.title}
                                    onChange={handleChange}
                                    maxLength={200}
                                    required
                                />

                            </div>

                            {/* DESCRIPTION */}

                            <div className="form-group">

                                <label htmlFor="task-description">
                                    Description
                                </label>

                                <textarea
                                    id="task-description"
                                    name="description"
                                    placeholder="Describe your task..."
                                    value={form.description}
                                    onChange={handleChange}
                                    rows={4}
                                />

                            </div>

                            {/* PRIORITY AND STATUS */}

                            <div className="form-row">

                                <div className="form-group">

                                    <label htmlFor="task-priority">
                                        Priority
                                    </label>

                                    <select
                                        id="task-priority"
                                        name="priority"
                                        value={form.priority}
                                        onChange={handleChange}
                                    >

                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>

                                    </select>

                                </div>

                                <div className="form-group">

                                    <label htmlFor="task-status">
                                        Status
                                    </label>

                                    <select
                                        id="task-status"
                                        name="status"
                                        value={form.status}
                                        onChange={handleChange}
                                    >

                                        <option value="To Do">To Do</option>

                                        <option value="In Progress">
                                            In Progress
                                        </option>

                                        <option value="Completed">
                                            Completed
                                        </option>

                                    </select>

                                </div>

                            </div>

                            {/* DUE DATE */}

                            <div className="form-group">

                                <label htmlFor="task-due-date">
                                    Due Date
                                </label>

                                <input
                                    id="task-due-date"
                                    type="date"
                                    name="dueDate"
                                    value={form.dueDate}
                                    onChange={handleChange}
                                />

                            </div>

                            {/* ATTACHMENTS */}

                            <div className="attachment-section">

                                <div className="attachment-heading">
                                    Attachments
                                </div>

                                {/* FILE AND FOLDER UPLOAD */}

                                <div className="attachment-upload-options">

                                    <label className="normal-attach-button">

                                        <Paperclip size={19} />

                                        Attach Files

                                        <input
                                            type="file"
                                            multiple
                                            accept="image/*,.pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx,.csv,.zip,.rar,.json,.xml"
                                            onChange={handleFileSelect}
                                            disabled={uploading}
                                        />

                                    </label>

                                    <label className="normal-attach-button">

                                        <FolderOpen size={19} />

                                        Upload Folder

                                        <input
                                            type="file"
                                            multiple
                                            webkitdirectory=""
                                            directory=""
                                            onChange={handleFileSelect}
                                            disabled={uploading}
                                        />

                                    </label>

                                </div>

                                <small className="attachment-help">
                                    Select multiple files or an entire folder.
                                    Maximum 100 MB per file.
                                </small>

                                {/* EXISTING ATTACHMENTS */}

                                {form.attachments.length > 0 && (

                                    <div className="selected-files">

                                        <strong>Existing attachments</strong>

                                        {form.attachments.map(
                                            (attachment, index) => (

                                                <div
                                                    className="selected-file"
                                                    key={
                                                        attachment._id ||
                                                        attachment.publicId ||
                                                        index
                                                    }
                                                >

                                                    {attachment.fileType === "image" ? (
                                                        <ImageIcon size={19} />
                                                    ) : (
                                                        <FileText size={19} />
                                                    )}

                                                    <span>
                                                        {attachment.fileName}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        disabled={uploading}
                                                        onClick={() =>
                                                            removeExistingAttachment(index)
                                                        }
                                                    >
                                                        <X size={17} />
                                                    </button>

                                                </div>

                                            )
                                        )}

                                    </div>

                                )}

                                {/* NEW FILES */}

                                {selectedFiles.length > 0 && (

                                    <div className="selected-files">

                                        <strong>
                                            Newly selected files ({selectedFiles.length})
                                        </strong>

                                        {selectedFiles.map((file, index) => (

                                            <div
                                                className="selected-file"
                                                key={`${file.name}-${file.lastModified}-${index}`}
                                            >

                                                {file.type.startsWith("image/") ? (
                                                    <ImageIcon size={19} />
                                                ) : (
                                                    <FileText size={19} />
                                                )}

                                                <span>
                                                    {file.name}
                                                    {file.size > 0 && (
                                                        <small>
                                                            {" "}({formatFileSize(file.size)})
                                                        </small>
                                                    )}
                                                </span>

                                                <button
                                                    type="button"
                                                    disabled={uploading}
                                                    onClick={() =>
                                                        removeSelectedFile(index)
                                                    }
                                                >
                                                    <X size={17} />
                                                </button>

                                            </div>

                                        ))}

                                    </div>

                                )}

                            </div>

                            {/* UPLOAD PROGRESS */}

                            {uploadProgress && (

                                <div className="dashboard-success">

                                    <LoaderCircle
                                        size={15}
                                        className="loading-icon"
                                        style={{
                                            display: "inline",
                                            marginRight: 7,
                                            verticalAlign: "middle"
                                        }}
                                    />

                                    {uploadProgress}

                                </div>

                            )}

                            {/* ERROR */}

                            {error && (

                                <div className="dashboard-error">
                                    {error}
                                </div>

                            )}

                            {/* ACTION BUTTONS */}

                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={closeModal}
                                    disabled={uploading}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="save-task-button"
                                    disabled={uploading}
                                >

                                    {uploading ? (

                                        <>
                                            <LoaderCircle
                                                size={17}
                                                className="loading-icon"
                                            />

                                            Saving...
                                        </>

                                    ) : (

                                        editingId
                                            ? "Update Task"
                                            : "Save Task"

                                    )}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );
}

export default Dashboard;