const mongoose = require("mongoose");
const Workspace = require("../models/Workspace");
const { addAvailabilityClient } = require("../utils/availabilityEvents");

const subscribeToWorkspaceAvailability = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.workspaceId)) return res.status(400).json({ message: "Invalid workspace." });
  try {
    const workspace = await Workspace.findOne({ _id: req.params.workspaceId, isActive: true, verificationStatus: "APPROVED" }).select("_id").lean();
    if (!workspace) return res.status(404).json({ message: "Workspace not found." });

    res.status(200);
    res.set({
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders?.();
    res.write("retry: 3000\n: connected\n\n");
    const removeClient = addAvailabilityClient(workspace._id, res);
    const heartbeat = setInterval(() => {
      if (!res.writableEnded) res.write(": heartbeat\n\n");
    }, 20000);
    heartbeat.unref?.();
    const cleanup = () => {
      clearInterval(heartbeat);
      removeClient();
    };
    res.once("close", cleanup);
  } catch (error) {
    console.error("Subscribe availability error:", error);
    if (!res.headersSent) res.status(500).json({ message: "Unable to subscribe to availability updates." });
    else res.end();
  }
};

module.exports = { subscribeToWorkspaceAvailability };