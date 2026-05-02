import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

export const fetchNotifications = async () => {
  try {
    const response = await axios.get(
      "http://20.207.122.201/evaluation-service/notifications",
      {
        headers: {
          Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
        },
      }
    );

    return response.data.notifications;

  } catch (error) {
  console.log("FULL ERROR:", error.response?.data || error.message);
  throw new Error("Error occurred");
}
};