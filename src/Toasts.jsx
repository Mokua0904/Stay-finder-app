import React from "react";
import { useStays } from "./StaysContext";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

export default function Toasts() {
  const { toasts } = useStays();

  return (
    <div className="toasts">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.type}`}>
          {t.type === "error" ? (
            <ErrorOutlineIcon fontSize="small" />
          ) : (
            <CheckCircleIcon fontSize="small" />
          )}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}