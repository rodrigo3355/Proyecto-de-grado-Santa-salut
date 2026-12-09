import {get} from "./api";

export const getAuditoria = async (pagina = 1, limite = 200) => {
    return get(`/auditoria?pagina=${pagina}&limite=${limite}`);
};