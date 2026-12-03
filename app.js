const cajerosAutorizados = [
  { usuario: "barista_sebas", pin: "cafe2026", nombre: "Sebas" },
  { usuario: "cajero_natalia", pin: "nata2026", nombre: "Natalia" }
];

let cajeroActivo = null;
let cajaAbierta = false;
let baseInicial = 0;
let saldoEfectivo = 0;
let saldoTransferencias = 0;
let horaIngreso = "";
let horaSalida = "";

const movimientos = [];

const catalogo = [
  { id: 1, producto: "Tinto", precio: 2500, stock: 50 },
  { id: 2, producto: "Capuchino", precio: 5500, stock: 30 },
  { id: 3, producto: "Pandebono", precio: 3000, stock: 20 },
  { id: 4, producto: "Palito de queso", precio: 3500, stock: 15 }
];

function iniciarTurno() {
  let intentos = 0;
  const maxIntentos = 3;

  while (intentos < maxIntentos && !cajaAbierta) {
    const userIngresado = prompt("Ingrese su usuario:");
    const pinIngresado = prompt("Ingrese su PIN:");

    const encontrado = cajerosAutorizados.find(
      (c) => c.usuario === userIngresado && c.pin === pinIngresado
    );

    if (encontrado) {
      cajeroActivo = encontrado;

      const montoBase = Number(
        prompt(`Bienvenido/a ${cajeroActivo.nombre}. Ingrese la base inicial en efectivo:`)
      );

      if (!isNaN(montoBase) && montoBase >= 0) {
        baseInicial = montoBase;
        saldoEfectivo = montoBase;
        horaIngreso = new Date().toLocaleTimeString();
        cajaAbierta = true;
        console.log(`Caja abierta por ${cajeroActivo.nombre} a las ${horaIngreso} con base de $${baseInicial}`);
      } else {
        alert("Monto de base inválido. Intente iniciar sesión nuevamente.");
      }
    } else {
      intentos++;
      alert(`Credenciales incorrectas. Intento ${intentos} de ${maxIntentos}`);
    }
  }

  if (!cajaAbierta) {
    console.log("Sistema bloqueado por exceso de intentos o cancelación.");
  }
}

function registrarVenta() {
  let listaProductos = "Seleccione el ID del producto:\n";
  catalogo.forEach((item) => {
    listaProductos += `${item.id}. ${item.producto} - $${item.precio} (Disp: ${item.stock})\n`;
  });

  const idSeleccionado = Number(prompt(listaProductos));
  const productoEncontrado = catalogo.find((p) => p.id === idSeleccionado);

  if (!productoEncontrado) {
    alert("Producto no encontrado.");
    return;
  }

  if (productoEncontrado.stock === 0) {
    alert(`Lo sentimos, "${productoEncontrado.producto}" está agotado.`);
    return;
  }

  const cantidad = Number(
    prompt(`¿Cuántos "${productoEncontrado.producto}" desea vender? (Disponibles: ${productoEncontrado.stock})`)
  );

  if (isNaN(cantidad) || cantidad <= 0) {
    alert("Cantidad inválida.");
    return;
  }

  if (cantidad > productoEncontrado.stock) {
    alert(`Stock insuficiente. Solo quedan ${productoEncontrado.stock} unidades.`);
    return;
  }

  const totalVenta = productoEncontrado.precio * cantidad;

  const metodo = prompt(
    `Total a pagar: $${totalVenta}\nSeleccione método de pago:\n1. Efectivo\n2. Transferencia`
  );

  let metodoPagoTexto = "";

  if (metodo === "1") {
    metodoPagoTexto = "Efectivo";
    saldoEfectivo += totalVenta;
  } else if (metodo === "2") {
    metodoPagoTexto = "Transferencia";
    saldoTransferencias += totalVenta;
  } else {
    alert("Método de pago inválido. Venta cancelada.");
    return;
  }

  productoEncontrado.stock -= cantidad;

  movimientos.push({
    id: movimientos.length + 1,
    tipo: "INGRESO",
    concepto: `${cantidad}x ${productoEncontrado.producto}`,
    monto: totalVenta,
    metodoPago: metodoPagoTexto,
    cajero: cajeroActivo.nombre,
    hora: new Date().toLocaleTimeString()
  });

  alert(
    `Venta registrada: $${totalVenta} (${metodoPagoTexto})\n` +
    `Stock restante de ${productoEncontrado.producto}: ${productoEncontrado.stock}`
  );
}

function registrarGasto() {
  const concepto = prompt("Ingrese el concepto del gasto (ej. Compra de leche):");
  if (!concepto || concepto.trim() === "") {
    alert("Concepto inválido.");
    return;
  }

  const monto = Number(prompt(`Ingrese el valor del gasto para "${concepto}":`));
  if (isNaN(monto) || monto <= 0) {
    alert("Monto inválido.");
    return;
  }

  if (monto > saldoEfectivo) {
    alert(`Saldo en efectivo insuficiente ($${saldoEfectivo}).`);
    return;
  }

  saldoEfectivo -= monto;

  movimientos.push({
    id: movimientos.length + 1,
    tipo: "EGRESO",
    concepto: concepto.trim(),
    monto: monto,
    metodoPago: "Efectivo",
    cajero: cajeroActivo.nombre,
    hora: new Date().toLocaleTimeString()
  });

  alert(`Gasto registrado: -$${monto} por "${concepto}".\nEfectivo disponible: $${saldoEfectivo}`);
}

function verMovimientos() {
  const ventasActuales = movimientos.filter((m) => m.tipo === "INGRESO");

  if (ventasActuales.length === 0) {
    alert("Aún no se han registrado ventas en este turno.\n\nPresione Aceptar para volver al menú.");
    return;
  }

  let reporte = "=== VENTAS ACTUALES DEL TURNO ===\n\n";
  let sumaVentas = 0;

  ventasActuales.forEach((v) => {
    reporte += `#${v.id} [${v.hora}] ${v.concepto} -> $${v.monto} (${v.metodoPago})\n`;
    sumaVentas += v.monto;
  });

  reporte += `\n----------------------------------\n`;
  reporte += `Cantidad de ventas: ${ventasActuales.length}\n`;
  reporte += `Total vendido hasta ahora: $${sumaVentas}\n\n`;
  reporte += `Presione Aceptar para volver al menú.`;

  console.table(movimientos);
  alert(reporte);
}

function agregarProducto() {
  const nombre = prompt("Ingrese el nombre del nuevo producto:");
  if (!nombre || nombre.trim() === "") {
    alert("El nombre del producto no puede estar vacío.");
    return;
  }

  const precio = Number(prompt(`Ingrese el precio de "${nombre}":`));
  if (isNaN(precio) || precio <= 0) {
    alert("Precio inválido.");
    return;
  }

  const stock = Number(prompt(`Ingrese el stock inicial de "${nombre}":`));
  if (isNaN(stock) || stock < 0) {
    alert("Stock inválido.");
    return;
  }

  const nuevoId = catalogo.length > 0 ? catalogo[catalogo.length - 1].id + 1 : 1;

  catalogo.push({
    id: nuevoId,
    producto: nombre.trim(),
    precio: precio,
    stock: stock
  });

  alert(
    `Producto agregado con éxito:\n` +
    `ID: ${nuevoId} | ${nombre.trim()} - $${precio} (Stock: ${stock})`
  );
}

function cerrarCaja() {
  const confirmar = prompt("¿Está seguro que desea cerrar la caja?\n1. Sí, cerrar turno\n2. No, volver al menú");
  if (confirmar !== "1") {
    return;
  }

  horaSalida = new Date().toLocaleTimeString();

  let totalVentas = 0;
  let totalGastos = 0;
  let cantidadVentas = 0;

  movimientos.forEach((m) => {
    if (m.tipo === "INGRESO") {
      totalVentas += m.monto;
      cantidadVentas++;
    } else if (m.tipo === "EGRESO") {
      totalGastos += m.monto;
    }
  });

  const resumenCierre =
    `=== CIERRE DE CAJA - CAFETERÍA ===\n` +
    `Cajero: ${cajeroActivo.nombre}\n` +
    `Hora de ingreso: ${horaIngreso}\n` +
    `Hora de salida:  ${horaSalida}\n` +
    `----------------------------------\n` +
    `Base inicial:         $${baseInicial}\n` +
    `Ventas realizadas:    ${cantidadVentas}\n` +
    `Total ventas:         $${totalVentas}\n` +
    `Total gastos:         $${totalGastos}\n` +
    `----------------------------------\n` +
    `Efectivo en caja:     $${saldoEfectivo}\n` +
    `En transferencias:    $${saldoTransferencias}\n` +
    `TOTAL GENERAL:        $${saldoEfectivo + saldoTransferencias}`;

  console.log(resumenCierre);
  alert(resumenCierre);

  cajaAbierta = false;
}

function mostrarMenu() {
  let opcion = "";

  while (cajaAbierta) {
    opcion = prompt(
      `=== CAFETERÍA (Cajero: ${cajeroActivo.nombre}) ===\n` +
      `Efectivo actual: $${saldoEfectivo} | Transferencias: $${saldoTransferencias}\n\n` +
      `1. Registrar venta\n` +
      `2. Registrar gasto / salida de caja\n` +
      `3. Ver movimientos del turno\n` +
      `4. Agregar nuevo producto al catálogo\n` +
      `5. Cerrar caja (Arqueo)\n\n` +
      `Seleccione una opción:`
    );

    switch (opcion) {
      case "1":
        registrarVenta();
        break;
      case "2":
        registrarGasto();
        break;
      case "3":
        verMovimientos();
        break;
      case "4":
        agregarProducto();
        break;
      case "5":
        cerrarCaja();
        break;
      default:
        alert("Opción no válida.");
    }
  }
}

iniciarTurno();

if (cajaAbierta) {
  mostrarMenu();
}