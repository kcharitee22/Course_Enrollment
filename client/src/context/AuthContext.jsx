import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether a user already has an active session.
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await api.get("/auth/me");

        // Supports either { user: {...} } or a direct user object.
        setUser(response.data.user ?? response.data);
      } catch (error) {
        setUser(null);
        console.error(error);
        
        
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Allows components to access authentication information.
export const useAuth = () => useContext(AuthContext);