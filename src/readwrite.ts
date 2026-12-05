import fs from 'fs/promises';
import { Tarea } from "./tipos.ts";
import { randomUUID } from "node:crypto";
// funcion no pura:

// Equivalencias entre como puede venir el estado en el archivo y los estados que se maneja: P,E,T,C.
const codigosDeEstado: {[texto: string]: string } ={ "PENDING": "P", "IN-PROGRESS": "E", "FINISHED": "T", "CANCELED": "C",
    "P":"P","E":"E","C":"C","T":"T"};

export async function cargarTareas():Promise<Tarea[]> 
{
    try 
    {
        
        const contenido = await fs.readFile('./archivos/tasks.json', 'utf-8'); // archivos vive dentro del repo, al lado de src
        const tareasPlanas=JSON.parse(contenido);
        // SI lo que vino desde el archivo no es un array o si es un array y esta vacio entonces se retorna un array vacio.
        if (!Array.isArray(tareasPlanas) || tareasPlanas.length===0 )
        {
         return [];
        }
        // Primero se ejecuta el .map que primero tenemos cada registro tipo unknow y devuelve la tarea bien configurada o null
        //Luego el .filter devuelve la lista de tarea que no sea nula y tiene un type predicate para definir correctamente lo que se retorna
        // en este caso tipo Tarea la lista.
        return tareasPlanas.map(parsearTareaYAgregarId).filter(tareaNoVacia);
    
    } 
    catch (error) 
    {
        console.error("Error al leer tasks.json:", error);
        return [];
    }
}
// unknown por que luiego de parsear no se convierte en una Tarea es un texto plano que puede ni siquiera tener la estructura minima del objeto Tarea.
function parsearTareaYAgregarId(elemento:unknown):Tarea | null
    {
        const registro=elemento as {[atributo: string]: unknown };
        // si ni siquiera existe o no es un objeot entonces se retorna null
    if (!elemento || typeof elemento !== "object") 
    {
      return null;
    }
    // Si los atributos obligatorios de Tarea no tienen bien su tipo todo el elemento no es valido.
    if ( typeof registro.titulo !== "string" || registro.titulo.trim() === "" || typeof registro.dificultad !== "number") 
    {
      return null;
    }
    // Se agrega cada atributo  y se corrige ya que los atributos por defecto tiene correcto su tipo por lo menos.
    const idFinal = obtenerTextoConDefault(registro.id, randomUUID());
    const descripcionFinal = obtenerTextoOpcional(registro.descripcion);
    const estadoFinal = obtenerTextoConDefault(normalizarEstado(registro.estado), "P");
    const fechaCreacionFinal = obtenerFechaOpcional(registro.fechaCreacion);
    const ultimaEdicionFinal = obtenerFechaOpcional(registro.ultimaEdicion);
    const fechaVencimientoFinal = obtenerFechaOpcional(registro.fechaVencimiento);

    return new Tarea(
      idFinal,
      registro.titulo,
      descripcionFinal,
      estadoFinal,
      fechaCreacionFinal,
      ultimaEdicionFinal,
      fechaVencimientoFinal,
      registro.dificultad
    );

}


// funcion pura: traduce el estado del archivo al codigo de la app  si no existe por default queda pendiente.
function normalizarEstado(estado: unknown): string
{
  if (typeof estado === "string")
    {
    return codigosDeEstado[estado.toUpperCase()] ?? "P";
    }
    return "P";
}


function obtenerTextoOpcional(valor: unknown): string | null 
{
  if (typeof valor !== "string") 
    {
      return null;
    }
  return valor;
}

function obtenerTextoConDefault(valor: unknown, valorPorDefecto: string): string {

  if (typeof valor === "string" && valor.trim() !== "") 
   {
     return valor;
   }
  return valorPorDefecto;
}

function obtenerFechaOpcional(valor: unknown): Date | null 
{
  if (typeof valor === "string" || typeof valor === "number" || valor instanceof Date) 
    {
     const fecha = new Date(valor);
     return Number.isNaN(fecha.getTime()) ? null : fecha;
    } 
  return null;
}

// Se le coloca el type predicate por que parsearTareaYAgregarId devuelve algo tipo null o tarea y typescript obliga a definir un solo tipo de 
// lo que se retorna entonces estamos diciendo devolvemos un booleano true o false y si es true entonces ese elemento puede ser tratado como tipo Tarea.
function tareaNoVacia(tarea: Tarea | null): tarea is Tarea {
  return tarea !== null;
}


//funcion no pura:
export async function escribirArchivo(listaActualizada: Tarea[], mensajeExito:string)
{
    let mensaje: string | null = null;
    const contenido = JSON.stringify(listaActualizada, null, 2);
    try 
    {
     await fs.writeFile('./archivos/tasks.json', contenido,"utf-8");
     console.log(mensajeExito)
    } catch (error) 
    {
       console.log(`No se pudo guardar el archivo: ${error}\n`);
    }   
}