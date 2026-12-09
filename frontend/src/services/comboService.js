export const getCombos = () => {
  return JSON.parse(localStorage.getItem("combos")) || [];
};

export const getProductos = () => {
  return JSON.parse(localStorage.getItem("productos")) || [];
};

export const getProductosFromCombo = (combo) => {
  const productos = getProductos();
  if (combo.nombre === "Combo Desayuno") {
    const leche = productos.find(p => p.nombre === "Leche 1L");
    const pan = productos.find(p => p.nombre === "Pan de molde");
    if (leche && pan) {
      return [
        { id: leche.id, nombre: leche.nombre, cantidad: 1, precio: leche.salePrice },
        { id: pan.id, nombre: pan.nombre, cantidad: 1, precio: pan.salePrice }
      ];
    }
  }
  if (combo.nombre === "Combo Familiar") {
    const arroz = productos.find(p => p.nombre === "Arroz 1kg");
    const leche = productos.find(p => p.nombre === "Leche 1L");
    if (arroz && leche) {
      return [
        { id: arroz.id, nombre: arroz.nombre, cantidad: 2, precio: arroz.salePrice },
        { id: leche.id, nombre: leche.nombre, cantidad: 2, precio: leche.salePrice }
      ];
    }
  }
  return [{ id: combo.id, nombre: combo.nombre, precio: combo.precio, cantidad: 1, esComboVirtual: true }];
};