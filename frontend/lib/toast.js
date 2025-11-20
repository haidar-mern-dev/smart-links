import toast from "react-hot-toast";

export function showSuccess(message) {
  try {
    toast.success(message, {
      style: {
        background: "#e6ffed",
        color: "#065f46",
        border: "1px solid #10b981",
      },
    });
  } catch (e) {
    // swallow - fallback
    try {
      toast.success(message);
    } catch (e) {}
  }
}

export function showError(message) {
  try {
    toast.error(message, {
      style: {
        background: "#fff5f5",
        color: "#822727",
        border: "1px solid #f87171",
      },
    });
  } catch (e) {
    try {
      toast.error(message);
    } catch (e) {}
  }
}

export default {
  showSuccess,
  showError,
};
