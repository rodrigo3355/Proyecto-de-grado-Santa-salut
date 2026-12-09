export const initMockData = () => {
  if (!localStorage.getItem("productos")) {
    localStorage.setItem("productos", JSON.stringify([
      { id: 1, nombre: "Arroz 1kg", purchasePrice: 3.5, salePrice: 4.5, stock: 20, expiry: "2026-12-01", supplier: "Alicorp" },
      { id: 2, nombre: "Leche 1L", purchasePrice: 2.0, salePrice: 2.8, stock: 10, expiry: "2026-05-10", supplier: "Pil" },
      { id: 3, nombre: "Azúcar 1kg", purchasePrice: 1.8, salePrice: 2.5, stock: 5, expiry: "2026-06-15", supplier: "Unión" },
      { id: 4, nombre: "Pan de molde", purchasePrice: 1.5, salePrice: 2.2, stock: 8, expiry: "2026-04-25", supplier: "Bimbo" }
    ]));
  }
  if (!localStorage.getItem("clientes")) {
    localStorage.setItem("clientes", JSON.stringify([
      { id: 1, nombre: "Juan Pérez", ci: "12345678", telefono: "77712345", deuda: 50 },
      { id: 2, nombre: "María López", ci: "87654321", telefono: "78945612", deuda: 0 }
    ]));
  }
  if (!localStorage.getItem("proveedores")) {
    localStorage.setItem("proveedores", JSON.stringify([
      { id: 1, nombre: "Distribuidora ABC", empresa: "ABC SRL", telefono: "77711122" },
      { id: 2, nombre: "Juan Importaciones", empresa: "Importaciones Juan", telefono: "78945612" }
    ]));
  }
  if (!localStorage.getItem("ventas")) localStorage.setItem("ventas", "[]");
  if (!localStorage.getItem("combos")) {
    localStorage.setItem("combos", JSON.stringify([
      { id: 1, nombre: "Combo Desayuno", precio: 7, fechaInicio: "2026-04-01", fechaFin: "2026-04-30", activo: true },
      { id: 2, nombre: "Combo Familiar", precio: 15, fechaInicio: "", fechaFin: "", activo: true }
    ]));
  }
  if (!localStorage.getItem("cajaHistorial")) localStorage.setItem("cajaHistorial", "[]");
  if (!localStorage.getItem("cajaActual")) localStorage.removeItem("cajaActual");
  if (!localStorage.getItem("usuarios")) {
    localStorage.setItem("usuarios", JSON.stringify([
      { id: 1, nombre: "Admin", email: "admin@santasalut.com", password: "123456", role: "admin" },
      { id: 2, nombre: "Cajero", email: "caja@santasalut.com", password: "123456", role: "caja" }
    ]));
  }
  if (!localStorage.getItem("proveedores")) {
  localStorage.setItem("proveedores", JSON.stringify([
    { id: 1, nombre: "Distribuidora ABC", empresa: "ABC SRL", nit: "123456789-0", telefono: "77711122" },
    { id: 2, nombre: "Juan Importaciones", empresa: "Importaciones Juan", nit: "987654321-1", telefono: "78945612" }
    ]));
  }
};