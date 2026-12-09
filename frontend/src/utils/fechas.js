// Convierte un <input type="date"> (YYYY-MM-DD) a ISO UTC para el backend.
export const fechaInputAISO = (valor) => {
  if (!valor) return null;
  const [anio, mes, dia] = String(valor).slice(0, 10).split("-").map(Number);
  if (!anio || !mes || !dia) return null;
  return new Date(Date.UTC(anio, mes - 1, dia)).toISOString();
};
