import PropTypes from "prop-types";
// src/components/ToastProvider.jsx
import { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext();

export function useToast() {
  return useContext(ToastContext);
}


export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);


  const removeToast = useCallback((id) => {
    setToasts((toasts) => toasts.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((message, type = "info") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((toasts) => [...toasts, { id, message, type }]);
    setTimeout(() => removeToast(id), 3500);
  }, [removeToast]);

  const contextValue = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} />
        ))}
      </div>
      <style>{`
        @keyframes toast-in {
          0% { opacity: 0; transform: translateY(-20px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </ToastContext.Provider>
  );
}


function Toast({ toast }) {
  return (
    <div
      className={`pointer-events-auto flex min-w-[220px] max-w-xs items-center gap-3 rounded-xl border px-4 py-3 shadow-lg transition-all duration-500 animate-toast-in bg-white/90
        ${toast.type === "success" ? "border-green-200 text-green-800" : ""}
        ${toast.type === "error" ? "border-red-200 text-red-800" : ""}
        ${toast.type === "info" ? "border-orange-200 text-orange-800" : ""}
      `}
      style={{ animation: "toast-in 0.5s cubic-bezier(.4,0,.2,1)" }}
    >
      {toast.type === "success" && (
        <svg className="h-5 w-5 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" /></svg>
      )}
      {toast.type === "error" && (
        <svg className="h-5 w-5 text-red-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" /></svg>
      )}
      {toast.type === "info" && (
        <svg className="h-5 w-5 text-orange-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 8v4m0 4h.01" /></svg>
      )}
      <span className="flex-1 text-sm font-medium">{toast.message}</span>
    </div>
  );
}

Toast.propTypes = {
  toast: PropTypes.shape({
    id: PropTypes.string.isRequired,
    message: PropTypes.string.isRequired,
    type: PropTypes.oneOf(["success", "error", "info"]).isRequired,
  }).isRequired,
};

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
