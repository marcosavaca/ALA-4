import { Tarea } from "./tipos.ts";
import { encadenar, sacarEspacios, aMinusculas, sacarTildes,pedir,validarNumero } from "./entrada.ts";
import {control} from "./validaciones.ts"
import { Interface } from "node:readline/promises";
import { validarDato } from "./entrada.ts";
import {mostrarTitulos} from "./mostrar.ts";

export async function menuConsultas(rl: Interface, listaDeTareas: Tarea[]): Promise<Tarea[]> 
{
  if (control(listaDeTareas))
  {
    console.log("Todavia no hay tareas cargadas.\n");
    return listaDeTareas;
  }

  console.log("Que desea hacer:\n1: Listar tareas prioridad alta\n2: Tareas relacionadas segun su titulo\n3: Listar tareas vencidas\n");
  const consulta = await pedir(rl, ">\n", (e) => validarNumero(e, 1, 3));
  const ahora = new Date();
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());

  switch (consulta) 
  {
    case 1:
       mostrarTitulos(listarPrioridadAlta(listaDeTareas, hoy));
       return listaDeTareas;
    case 2:
      const titulo = await pedir(rl, "Ingrese un titulo: \n", (e) => validarDato(e, null, true));
      mostrarTitulos(tareasRelacionadas(titulo, listaDeTareas));
      return listaDeTareas;
    case 3:
      mostrarTitulos(tareasVencidas(listaDeTareas, hoy));
      return listaDeTareas;
    default:
      return listaDeTareas;
  }
}

//Prioridad alta:
export function listarPrioridadAlta(listaDeTareas: Tarea[],hoy:Date): Tarea[]
{
    return listaDeTareas.filter(armadora(hoy)); // va por cada tarea y la funcion callback tienePrioridad devuelve true o false
}// guardando solo las tareas con prioridad alta para poder imprimir.

//funcion pura:
function armadora(hoy:Date):(tarea:Tarea)=>boolean // Funcion armadora ya que se requiere  para que se pase hoy para que no sea impura.
{                  
    //funcion pura  callback                                     Por que la funcion que tenga el new Date() es impura, dejando estas puras.
    return function(tarea: Tarea): boolean
    {
        return calcularPrioridad(tarea,hoy) === "alta"; 
    }
    
}
// funcion pura: De cada tarea se calcula sus dias hasta su vencimiento si son menores que 4 la prioridad es alta, cualquier otra es baja, ya que solo
// importan las de prioridad alta que son las unicas que se van a listar.
export function calcularPrioridad(tarea: Tarea,hoy:Date): string
{
    if (!estaActiva(tarea))
    {
        return "baja";
    }
    const dias = diasHastaVencer(tarea.fechaVencimiento, hoy);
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
    return tarea.estado.estaActiva();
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
function esPalabraClave(palabra: string): boolean
{
  return palabra.length > 3;
}

// Función pura: extrae palabras importantes de un texto
function palabrasClave(texto: string): string[] 
{
  return texto.split(" ").filter(esPalabraClave);
}

function coincideConAlgunaPalabra(palabrasTarea: string[]): (palabra: string) => boolean {
  return function (palabra: string): boolean {
    return palabrasTarea.includes(palabra);
  };
}

// Vencidas, que no esten ni terminadas ni canceladas y tengan fecha vencimiento que ya paso.
export function tareasVencidas(listaDeTareas: Tarea[],hoy:Date): Tarea[]
{
    return listaDeTareas.filter(armadora2(hoy)); // Se tiene armadora2 para que se pase hoy y no sean inpuras al tener new Date()
}
function armadora2(hoy:Date):(tarea:Tarea)=>boolean
{
    // funcion pura callback:
    return function (tarea: Tarea): boolean
    {
        const dias = diasHastaVencer(tarea.fechaVencimiento,hoy );
        // Si dias es menor que 0 y no esta ni terminada ni cancelada.
        return estaActiva(tarea) && dias !== null && dias < 0;
    }
}