import { createContext, useContext } from "react";

export const AuthContext = createContext(null);
export const AppContext = createContext(null);

export const useAuth = () => useContext(AuthContext);
export const useApp = () => useContext(AppContext);
