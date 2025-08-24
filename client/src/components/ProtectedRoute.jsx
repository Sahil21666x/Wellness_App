import React from "react";
import { Navigate } from "react-router-dom";

// Simple auth check (replace with real logic as needed)
function isAuthenticated() {
	return !!localStorage.getItem("token");
}

const ProtectedRoute = ({ children }) => {
	if (!isAuthenticated()) {
		return <Navigate to="/" replace />;
	}
	return children;
};

export default ProtectedRoute;
