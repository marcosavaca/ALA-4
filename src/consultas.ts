import { Tarea } from "./tipos.ts";
import { encadenar, sacarEspacios, aMinusculas, sacarTildes,pedir,validarNumero } from "./entrada.ts";
import {control} from "./validaciones.ts"
import { Interface } from "node:readline/promises";
import { validarDato } from "./entrada.ts";
import {mostrarTitulos} from "./mostrar.ts";

// Funcion impura
export async function menuConsultas(rl: Interface, listaDeTareas: Tarea[]): Promise<Tarea[]> 
{
  if (control(listaDeTareas))
  {
    console.log("Todavia no hay tareas cargadas.\n");
    return listaDeTareas;
  }

  console.log("Que desea hacer: 1) Listar tareas prioridad alta 2) Tareas relacionadas segun su titulo 3) Listar tareas vencidas\n");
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

//funcion pura:
export function listarPrioridadAlta(listaDeTareas: Tarea[],hoy:Date): Tarea[]
{
    return listaDeTareas.filter(armadoraPrioridadAlta(hoy)); // va por cada tarea y la funcion callback tienePrioridad devuelve true o false
}// guardando solo las tareas con prioridad alta para poder imprimir.

//funcion pura:
function armadoraPrioridadAlta(hoy:Date):(tarea:Tarea)=>boolean // Funcion armadora ya que se requiere  para que se pase hoy para que no sea impura.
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
    else
    {
        return "baja"
    }
}

// funcion pura: una tarea terminada o cancelada ya no necesita atencion.
function estaActiva(tarea: Tarea): boolean
{
    return tarea.estado.estaActiva();
}

// funcion pura:
export function diasHastaVencer(fechaVencimiento: Date | null, hoy: Date): number | null
{
    if (fechaVencimiento === null)
    {
        return null;
    }
    // 24 horas*60 minutos*60 segundos *1000 milisegundos da todo un dia en numero de milisegundos
    // Nota: es que el getTime no toma en cuenta la hora se elige 00:00 al azar si no se tiene que agregar.
    const unDia = 24 * 60 * 60 * 1000;
    return Math.floor((fechaVencimiento.getTime() - hoy.getTime()) / unDia); // Los dias que faltan menos la fecha actual todo en milisegundos.
}



// relacionadas: comparten alguna palabra importante del titulo o la descripcion.
export function tareasRelacionadas(titulo: string, listaDeTareas: Tarea[]): Tarea[]
{
    return listaDeTareas.filter(relacionadaCon(titulo));
}

function relacionadaCon(titulo: string): (tarea: Tarea) => boolean 
{
    // composicion de funciones, encadenar devuelve funcion y al pasar un string utiliza mas de una funcion exterior.
  const normalizar = encadenar(sacarEspacios, aMinusculas, sacarTildes);
   /*Esto se ejecuta 1 sola vez ya que estamos en una funcion armadora, armamos un array de palabras  del titulo
   y comparamos con el array de palabras que nos da el callback de cada tarea.
   */
  const tituloBuscado = normalizar(titulo);
  const ArrayDePalabrasDelTitulo= desarmarEnPalabrasClave(tituloBuscado);


// Funcion callback que busca en el array de palabra del titulo buscado si coincide con el titulo de cada tarea
  return function (tarea: Tarea): boolean  
  {
    //Dejamso sin espacio,tildes y todo a minusculas:
    const tituloTarea = normalizar(tarea.titulo);
    
    //coincideConAlgunaPalabra es una funcion armadora y pregunta si incluye el array de palabras de la tarea actual con cada palabra 
    // del titulo buscado que se pasa al callback.
    const palabrasTarea = desarmarEnPalabrasClave(tituloTarea); 
    const coincidencias = ArrayDePalabrasDelTitulo.filter(coincideConAlgunaPalabra(palabrasTarea));

    // Si hay 1 o mas coincidencias ya
    if (coincidencias.length > 0)
    {
        return  true;
    }
    else
    {
        return false;
    }
  }
}


// Funcion pura que desarma el titulo en un array de palabras:
function desarmarEnPalabrasClave(texto: string): string[] 
{
    // Mandamos cada elemento del array de palabras si es que supera las 3 letras.
  return texto.split(" ").filter(esPalabraClave);
}

// Funcion pura, callback que recibe cada elemento del array de palabras.
function esPalabraClave(palabra: string): boolean
{
    // Si el elemento del array de palabras no tiene mas de 3 letras entonces se descarta.
  return palabra.length > 3;
}

// Funcion pura:
function coincideConAlgunaPalabra(palabrasTarea: string[]): (palabra: string) => boolean 
{
  return function (palabra: string): boolean 
  {
    return palabrasTarea.includes(palabra);
  }
}

// Vencidas, que no esten ni terminadas ni canceladas y tengan fecha vencimiento que ya paso.
export function tareasVencidas(listaDeTareas: Tarea[],hoy:Date): Tarea[]
{
    return listaDeTareas.filter(armadoraDeVencidas(hoy)); // Se tiene armadora2 para que se pase hoy y no sean inpuras al tener new Date()
}
function armadoraDeVencidas(hoy:Date):(tarea:Tarea)=>boolean
{
    // funcion pura callback:
    return function (tarea: Tarea): boolean
    {
        const dias = diasHastaVencer(tarea.fechaVencimiento,hoy );
        // Si dias es menor que 0 y no esta ni terminada ni cancelada.
        if (estaActiva(tarea) && dias !== null && dias < 0){
            return true;
        }
        else
        {
            return false;
        }
    }
}