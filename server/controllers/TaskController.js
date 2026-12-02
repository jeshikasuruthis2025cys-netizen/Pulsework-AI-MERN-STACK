import Task from "../models/Task.js";

// =====================================
// CREATE TASK
// =====================================

export const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      assignedTo,
      dueDate,
      attachments,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description || "",
      status: status || "To Do",
      priority: priority || "Medium",
      assignedTo: assignedTo || null,
      dueDate: dueDate || null,
      attachments: Array.isArray(attachments)
        ? attachments
        : [],
      createdBy: req.user.id || req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });

  } catch (error) {
    console.error("CREATE TASK ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create task",
    });
  }
};

// =====================================
// GET ALL TASKS
// =====================================

export const getTasks = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const tasks = await Task.find({
      createdBy: userId,
    })
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });

  } catch (error) {
    console.error("GET TASKS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch tasks",
    });
  }
};

// =====================================
// GET SINGLE TASK
// =====================================

export const getTaskById = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const task = await Task.findOne({
      _id: req.params.id,
      createdBy: userId,
    }).populate("assignedTo", "name email");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });

  } catch (error) {
    console.error("GET SINGLE TASK ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch task",
    });
  }
};

// =====================================
// UPDATE TASK
// =====================================

export const updateTask = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const allowedFields = [
      "title",
      "description",
      "status",
      "priority",
      "assignedTo",
      "dueDate",
      "attachments",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (
        Object.prototype.hasOwnProperty.call(
          req.body,
          field
        )
      ) {
        updates[field] = req.body[field];
      }
    }

    if (
      updates.title !== undefined &&
      (!updates.title || !updates.title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Task title cannot be empty",
      });
    }

    if (updates.title) {
      updates.title = updates.title.trim();
    }

    if (
      updates.attachments !== undefined &&
      !Array.isArray(updates.attachments)
    ) {
      return res.status(400).json({
        success: false,
        message: "Attachments must be an array",
      });
    }

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: userId,
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate("assignedTo", "name email");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task,
    });

  } catch (error) {
    console.error("UPDATE TASK ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update task",
    });
  }
};

// =====================================
// DELETE TASK
// =====================================

export const deleteTask = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      createdBy: userId,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });

  } catch (error) {
    console.error("DELETE TASK ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete task",
    });
  }
};