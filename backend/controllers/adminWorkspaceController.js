const Workspace = require("../models/Workspace");

// =========================================
// GET PENDING WORKSPACES
// ADMIN ONLY
// =========================================

const getPendingWorkspaces = async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      verificationStatus: "PENDING",
    })
      .populate(
        "owner",
        "name email phone"
      )
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      count: workspaces.length,
      workspaces,
    });
  } catch (error) {
    console.error(
      "Get pending workspaces error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while fetching pending workspaces",
    });
  }
};

// =========================================
// APPROVE WORKSPACE
// ADMIN ONLY
// =========================================

const approveWorkspace = async (req, res) => {
  try {
    const workspace =
      await Workspace.findById(
        req.params.id
      );

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found",
      });
    }

    workspace.verificationStatus =
      "APPROVED";

    await workspace.save();

    res.status(200).json({
      message:
        "Workspace approved successfully",
      workspace,
    });
  } catch (error) {
    console.error(
      "Approve workspace error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while approving workspace",
    });
  }
};

// =========================================
// REJECT WORKSPACE
// ADMIN ONLY
// =========================================

const rejectWorkspace = async (req, res) => {
  try {
    const workspace =
      await Workspace.findById(
        req.params.id
      );

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found",
      });
    }

    workspace.verificationStatus =
      "REJECTED";

    await workspace.save();

    res.status(200).json({
      message:
        "Workspace rejected successfully",
      workspace,
    });
  } catch (error) {
    console.error(
      "Reject workspace error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while rejecting workspace",
    });
  }
};

module.exports = {
  getPendingWorkspaces,
  approveWorkspace,
  rejectWorkspace,
};