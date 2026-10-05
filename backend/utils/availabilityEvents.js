const clientsByWorkspace = new Map();

const addAvailabilityClient = (workspaceId, response) => {
  const key = String(workspaceId);
  if (!clientsByWorkspace.has(key)) clientsByWorkspace.set(key, new Set());
  const clients = clientsByWorkspace.get(key);
  clients.add(response);
  return () => {
    clients.delete(response);
    if (!clients.size) clientsByWorkspace.delete(key);
  };
};

const publishAvailabilityUpdate = (workspaceId, reason = "availability-changed") => {
  const clients = clientsByWorkspace.get(String(workspaceId));
  if (!clients) return 0;
  const payload = JSON.stringify({ workspaceId: String(workspaceId), reason, updatedAt: new Date().toISOString() });
  let delivered = 0;
  for (const response of clients) {
    try {
      response.write(`event: availability:update\ndata: ${payload}\n\n`);
      delivered += 1;
    } catch {
      clients.delete(response);
    }
  }
  if (!clients.size) clientsByWorkspace.delete(String(workspaceId));
  return delivered;
};

module.exports = { addAvailabilityClient, publishAvailabilityUpdate };