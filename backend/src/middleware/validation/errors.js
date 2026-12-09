const GENERAL = 'Default';

export function respondErrorJoi(res, error) {
    const errorsByField = {};
    const detalles = (error && error.details) ? error.details : [];
    for (const detalle of detalles) {
        let path = detalle.path;
        if (!path) {
            path = [];
        }

        let context = detalle.context;
        if (!context) {
            context = {};
        }

        const message = detalle.message;

        let campo = context.key;
        if (campo === undefined || campo === null) {
            const segmentosNoNumericos = path.filter(function (p) {
                return typeof p !== 'number';
            });
            campo = segmentosNoNumericos[segmentosNoNumericos.length - 1];
        }
        if (campo === undefined || campo === null) {
            campo = GENERAL;
        }

        const etiqueta = context.label;

        let texto = message;
        if (etiqueta !== undefined && etiqueta !== null && etiqueta !== '' && etiqueta !== campo) {
            texto = message.split(etiqueta).join(campo);
        }

        let lista = errorsByField[campo];
        if (lista === undefined) {
            lista = [];
            errorsByField[campo] = lista;
        }
        lista.push(texto);
    }
    return res.status(400).json({ error: errorsByField });
}

export function respondErrorDefault(res, status, mensaje) {
    return res.status(status).json({ error: { [GENERAL]: [mensaje] } });
}