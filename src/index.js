import '../dist/public/css/main.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import Swal from 'sweetalert2';

document.addEventListener('DOMContentLoaded', () => {

  // Capturar los elementos del DOM
  const inputPolaca = document.getElementById('inputPolaca');
  const salidaInfija = document.getElementById('salidaInfija');
  const resultadoFinal = document.getElementById('resultadoFinal');
  const btnGuardar = document.getElementById('btnGuardar');
  const btnVerGuardadas = document.getElementById('btnVerGuardadas');
  const btnLimpiarTodo = document.getElementById('btnLimpiarTodo');

  // Cargar expresiones guardadas (si existen)
  let listaExpresiones = JSON.parse(localStorage.getItem('expresionesGuardadas')) ?? [];

  // Función para saber si un símbolo es operador
  const esOperador = simbolo => ['+', '-', '*', '/'].includes(simbolo);

  // Variables internas del parser
  let tokens = [];
  let indiceToken = 0;

  // Función que convierte notación polaca prefija a infija y evalúa
  const convertirYEvaluar = () => {
    if (indiceToken >= tokens.length)
      throw new Error("Expresión incompleta: faltan operandos.");

    const simbolo = tokens[indiceToken++];

    if (esOperador(simbolo)) {
      const operando1 = convertirYEvaluar();
      const operando2 = convertirYEvaluar();

      const operaciones = {
        '+': () => operando1.valor + operando2.valor,
        '-': () => operando1.valor - operando2.valor,
        '*': () => operando1.valor * operando2.valor,
        '/': () => {
          if (operando2.valor === 0) throw new Error("División por cero.");
          return operando1.valor / operando2.valor;
        }
      };

      const valor = operaciones[simbolo]();
      return {
        infija: `( ${operando1.infija} ${simbolo} ${operando2.infija} )`,
        valor
      };
    }

    // Si no es operador, debe ser número
    const valor = parseFloat(simbolo);
    if (isNaN(valor)) throw new Error(`"${simbolo}" no es un número válido.`);
    return { infija: simbolo, valor };
  };

  // Evento: cuando el usuario escribe
  inputPolaca.addEventListener('input', () => {
    const expresion = inputPolaca.value.trim();

    if (!expresion) {
      salidaInfija.value = '';
      resultadoFinal.value = '';
      return;
    }

    tokens = expresion.split(/\s+/);
    indiceToken = 0;

    try {
      const resultado = convertirYEvaluar();
      if (indiceToken < tokens.length)
        throw new Error("Expresión inválida: sobran operandos.");

      salidaInfija.value = resultado.infija;
      resultadoFinal.value = resultado.valor;
    } catch (error) {
      salidaInfija.value = 'Error';
      resultadoFinal.value = error.message;
    }
  });

  // Guardar expresión
  btnGuardar.addEventListener('click', async () => {
    const expresion = inputPolaca.value.trim();

    if (!expresion) {
      return Swal.fire({
        icon: 'error',
        title: 'Campo vacío',
        text: 'Debes ingresar una expresión antes de guardarla.'
      });
    }

    listaExpresiones.push(expresion);
    localStorage.setItem('expresionesGuardadas', JSON.stringify(listaExpresiones));

    await Swal.fire({
      icon: 'success',
      title: 'Guardada correctamente',
      text: `La expresión "${expresion}" se almacenó.`,
      timer: 1500,
      showConfirmButton: false
    });
  });

  // Mostrar lista de expresiones guardadas
  btnVerGuardadas.addEventListener('click', () => {
    if (listaExpresiones.length === 0) {
      return Swal.fire('Sin registros', 'Aún no has guardado ninguna expresión.', 'info');
    }

    const listaHTML = listaExpresiones
      .map((exp, i) => `<li class="list-group-item"><strong>${i + 1}.</strong> ${exp}</li>`)
      .join('');

    Swal.fire({
      title: '📘 Expresiones Guardadas',
      html: `<ul class="list-group mt-3">${listaHTML}</ul>`,
      confirmButtonText: 'Cerrar',
      width: 400
    });
  });

  // Limpiar todas las expresiones guardadas
  btnLimpiarTodo.addEventListener('click', async () => {
    if (listaExpresiones.length === 0) {
      return Swal.fire('Vacío', 'No hay expresiones para eliminar.', 'info');
    }

    const confirmacion = await Swal.fire({
      icon: 'warning',
      title: '¿Borrar todas las expresiones?',
      text: 'Esta acción no se puede deshacer.',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, borrar todo'
    });

    if (confirmacion.isConfirmed) {
      listaExpresiones = [];
      localStorage.removeItem('expresionesGuardadas');
      Swal.fire('Eliminadas', 'Todas las expresiones han sido borradas.', 'success');
    }
  });
});
