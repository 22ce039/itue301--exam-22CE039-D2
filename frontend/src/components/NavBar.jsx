
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NavBar = () => {

  const { user, role, token, logout } = useAuth();

  return (
    <nav className="navbar">

      <h2>MediSlot</h2>

      <div className="nav-links">

        {!token ? (
          <Link to="/">Login</Link>
        ) : (
          <>
            {role === "patient" && (
              <>
                <Link to="/book">Book Appointment</Link>

                <Link to="/my-appointments">
                  My Appointments
                </Link>
              </>
            )}

            {role === "doctor" && (
              <Link to="/doctor">
                Doctor Panel
              </Link>
            )}

            <span>
              {user?.name || "User"}
            </span>

            <button onClick={logout}>
              Logout
            </button>
          </>
        )}

      </div>

    </nav>
  );
};

export default NavBar;
