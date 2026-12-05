import { Tarea } from "./tipos.ts";
import { encadenar, sacarEspacios, aMinusculas, sacarTildes,pedir,validarDato } from "./entrada.ts";

//Prioridad alta:
export function listarPrioridadAlta(listaDeTareas: Tarea[]): Tarea[]
{
    return listaDeTareas.filter(tienePrioridad); // va por cada tarea y la funcion callback tienePrioridad devuelve true o false
}// guardando solo las tareas con prioridad alta para poder imprimir.

    function tienePrioridad(tarea: Tarea): boolean
    {
        return calcularPrioridad(tarea) === "alta";
    };
    

// funcion pura: De cada tarea se calcula sus dias hasta su vencimiento si son menores que 4 la prioridad es alta, cualquier otra es baja, ya que solo
// importan las de prioridad alta que son las unicas que se van a listar.
export function calcularPrioridad(tarea: Tarea): string
{
    if (!estaActiva(tarea))
    {
        return "baja";
    }
    const dias = diasHastaVencer(tarea.fechaVencimiento, new Date());
    if (dias !== null && dias <4)
    {
        return "alta";
    }
    else{
        return "baja"
    }
}

// funcion pura: una tarea terminada o cancelada ya no necesita atencion.
function estaActiva(tarea: Tarea): boolean
{
    return tarea.estado === "P" || tarea.estado === "E";
}

// funcion pura: dias que faltan para el vencimiento (negativo si ya vencio), o null si no tiene fecha. Funcion que la usa para listar
// tareas de prioridad alta como tambien para listar las vencidas.
export function diasHastaVencer(fechaVencimiento: Date | null, hoy: Date): number | null
{
    if (fechaVencimiento === null)
    {
        return null;
    }
    const unDia = 24 * 60 * 60 * 1000;
    return Math.floor((fechaVencimiento.getTime() - hoy.getTime()) / unDia);
}



// relacionadas: comparten alguna palabra importante del titulo o la descripcion.
export function tareasRelacionadas(titulo: string, listaDeTareas: Tarea[]): Tarea[]
{
    return listaDeTareas.filter(relacionadaCon(titulo));
}

function relacionadaCon(titulo: string): (tarea: Tarea) => boolean {
    // composicion de funciones:
  const normalizar = encadenar(sacarEspacios, aMinusculas, sacarTildes);
  const tituloBuscado = normalizar(titulo);
  // pasamos el tituloBuscado para un array de todas sus palabras separando cuando haya un espacio y la palabra tenga una longitud>3.
  const palabrasBuscadas = palabrasClave(tituloBuscado);

  return function (tarea: Tarea): boolean  // Funcion callback que busca en el array de palabra del titulo buscado si coincide con el titulo de cada tarea
  {
    const tituloTarea = normalizar(tarea.titulo);

    const palabrasTarea = palabrasClave(tituloTarea); // array de palabras de cada tarea
    const coincidencias = palabrasBuscadas.filter(coincideConAlgunaPalabra(palabrasTarea));

    // Si hay 1 o mas coincidencias ya
    if (coincidencias.length > 0)
    {
        return  true;
    }
    else{
        return false;
    }
  };
}

// 1. Callback para filtrar palabras clave (más de 3 letras)
function esPalabraClave(palabra: string): boolean {
  return palabra.length > 3;
}

// Función pura: extrae palabras importantes de un texto
function palabrasClave(texto: string): string[] {
  return texto.split(" ").filter(esPalabraClave);
}

function coincideConAlgunaPalabra(palabrasTarea: string[]): (palabra: string) => boolean {
  return function (palabra: string): boolean {
    return palabrasTarea.includes(palabra);
  };
}

// Vencidas, que no esten ni terminadas ni canceladas y tengan fecha vencimiento que ya paso.
export function tareasVencidas(listaDeTareas: Tarea[]): Tarea[]
{
    return listaDeTareas.filter(callback);
}
function callback(tarea: Tarea): boolean
{
    const dias = diasHastaVencer(tarea.fechaVencimiento, new Date());
    // Si dias es menor que 0 y no esta ni terminada ni cancelada.
    return estaActiva(tarea) && dias !== null && dias < 0;
}
