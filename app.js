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