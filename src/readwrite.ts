import fs from 'fs/promises';
import { Tarea } from "./tipos.ts";
import { randomUUID } from "node:crypto";
import { estadoDesde } from "./estados.ts";   

// funcion no pura:

export async function cargarTareas():Promise<Tarea[]> 
{
    try 
    {
        
        const contenido = await fs.readFile('./archivos/tasks.json', 'utf-8'); // archivos vive dentro del repo, al lado de src
        const tareasPlanas=JSON.parse(contenido);
        // SI lo que vino desde el archivo no es un array o si es un array y esta vacio entonces se retorna un array vacio.
        // taks.JSON tiene esta estructura: [{atributo:algo;etc},{etc}] es decir un array de objetos.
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
        // si ni siquiera existe o no es un objeot entonces se retorna null
    if (!elemento || typeof elemento !== "object") 
    {
      return null;
    }
    // Como comprobamos que  el elemento dentro del array es un objeto:[{elemento1}{elemento2}] entonces:
    // Escribimos esto para poder hacer registro.propiedad.
    const registro=elemento as {[atributo: string]: unknown };
    // Si los atributos obligatorios de Tarea no tienen bien su tipo todo el elemento no es valido.
    if ( typeof registro.titulo !== "string" || registro.titulo.trim() === "" || typeof registro.dificultad !== "number") 
    {
      return null;
    }
    // Se agrega cada atributo  y se corrige ya que los atributos por defecto tiene correcto su tipo por lo menos.
    const idFinal = obtenerTextoConDefault(registro.id, randomUUID());
    const descripcionFinal = obtenerTextoOpcional(registro.descripcion);
    const estadoFinal = estadoDesde(registro.estado);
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

function obtenerTextoOpcional(valor: unknown): string | null 
{
  if (typeof valor !== "string") 
    {
      return null; //Ni siquiera existe lo dejamos como null por que es opcional.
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

     if(Number.isNaN(fecha.getTime()))
      {
        return null; //Si no es un numero la fecha pasada por tasks.JSON.
      }
     else
      {
      return fecha;// Mantenemos.
      } 
    }
  return null; //Ni siquiera existe.
}

// Se le coloca el type predicate por que parsearTareaYAgregarId devuelve algo tipo null o tarea y typescript obliga a definir un solo tipo de 
// lo que se retorna entonces estamos diciendo devolvemos un booleano true o false y si es true entonces ese elemento puede ser tratado como tipo Tarea.
function tareaNoVacia(tarea: Tarea | null): tarea is Tarea 
{
  return tarea !== null;
}


//funcion no pura:
export async function escribirArchivo(listaActualizada: Tarea[], mensajeExito:string)
{
    // stringify llama en cada uno de los valores fija si tienen el metodo toJSON que lo tiene estado entonces lo ejecuta y deeuvle el estado.codigo
    // Es decir "P","E","T","C"
    const contenido = JSON.stringify(listaActualizada, null, 2);
    try 
    {
     await fs.writeFile('./archivos/tasks.json', contenido,"utf-8");
     console.log(mensajeExito)
    } 
    catch (error) 
    {
       console.log(`No se pudo guardar el archivo: ${error}\n`);
    }   
}