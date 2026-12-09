import {post} from "./api";
import jwtDecode from "jwt-decode";

export const login = async (email, password) => {
    if (!email || !password) {
        throw new Error("Email y contraseña son obligatorios");
    }

    const response = await post("/auth/login", {email, password});
    const token = response.token;
    if (!token) {
        throw new Error("No se recibió token");
    }
    localStorage.setItem("token", token);

    const decoded = jwtDecode(token);

    const user = {
        id: decoded.id,
        name: decoded.nombre,
        email: decoded.email,
        role: decoded.rol === "administrador" ? "admin" : "caja",
    };

    return {token, user};
};