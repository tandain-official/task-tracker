import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const icons = {
  success: <CheckCircle size={20} className="toast-icon success" />,
  error: <AlertCircle size={20} className="toast-icon error" />,
  warning: <AlertTriangle size={20} className="toast-icon warning" />,
  info: <Info size={20} className="toast-icon info" />,
};

const Toast = ({ toast, removeToast }) => {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    // Timeout matches the CSS animation duration for closing
    let hideTimeout;
    if (isClosing) {
      hideTimeout = setTimeout(() => {
        removeToast(toast.id);
      }, 300); // 300ms matches exit animation
    }
    return () => clearTimeout(hideTimeout);
  }, [isClosing, removeToast, toast.id]);

  const handleClose = () => {
    setIsClosing(true);
  };

  return (
    <div className={`toast-card ${toast.type} ${isClosing ? 'toast-exit' : 'toast-enter'}`}>
      <div className="toast-icon-wrapper">
        {icons[toast.type] || icons.info}
      </div>
      <div className="toast-message">
        {toast.message}
      </div>
      <button className="toast-close" onClick={handleClose}>
        <X size={16} />
      </button>
    </div>
  );
};

export default Toast;
