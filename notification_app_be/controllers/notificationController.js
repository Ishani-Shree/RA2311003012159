import { fetchNotifications } from "../services/notificationService.js";
import { getTopNotifications } from "../utils/priority.js";
import { Log } from "../middleware/log.js";

export const getTopNotificationsController = async (req, res) => {
  try {
    await Log("backend", "info", "controller", "Fetching notifications");

    const data = await fetchNotifications(process.env.ACCESS_TOKEN);

    const top = getTopNotifications(data);

    await Log("backend", "info", "controller", "Top 10 computed");

    res.json(top);
  } catch (err) {
    await Log("backend", "error", "controller", err.message);
    res.status(500).json({ error: "Error occurred" });
  }
};