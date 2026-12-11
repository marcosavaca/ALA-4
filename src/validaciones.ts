import  { Tarea } from "./tipos.ts";
import { encadenar,sacarEspacios,sacarTildes,aMinusculas } from "./entrada.ts";


// funcion pura
export function control(listaDeTareas: Tarea[]): boolean {
    if (listaDeTareas.length === 0) 
    {
        
        return true;
    }
    return false;
}
//funcion pura
export function esVacio(valor: string| Date | null, mensaje:string): string
    {
        if(valor===null || valor===undefined)
        {
         return `${mensaje}: Sin datos \n`;
        }
        if (valor instanceof Date)  //un fecha no se deja vacia y por default se poone la fecha de creacion.
        {
            return `${mensaje}: ${valor} \n`;
        }
        if(typeof valor === "string")
        {
            if (valor.trim() === "")
            {
                return `${mensaje}: Sin datos \n`;
            }  // si es un string y espacio en blanco entonces es vacio.
        }
        // si no cumple que sea nulo o stirng y espacio en blanco entonces es falso.
        return `${mensaje}: ${valor} \n`;
    }
    // funcion pura: mantener o editar atributo de la tarea, si es que coloc un valor diferente a "".
export function resolverEdicion(entrada: string, valorAnterior:string | null):string | null
    {
      // mantener
        if (entrada === "")
        {
        return valorAnterior;
        }
        //vaciar, espacio en blanco " " se vacia.
        if (entrada.trim() === ""){
        return "";
        }
        //Si no es espacio en blanco ni tampoco se mantiene
        return entrada;// valor nuevo
    }

    // funcion pura pen editando la tarea, si es "" se mantiene, si es " " se deja en blanco, ninguna de las anteriores se retorna nuevo valor.
export function resolverEdicionFecha(entrada: string, valorAnterior: Date | null): Date | null  //Despues de pedirFecha ya esta validado, esto es para editar o convertir a Date.
{
    if (entrada === "")
    { 
        return valorAnterior;
    }      // mantener
    if (entrada.trim() === "")
    {
     return null;      

    }  // vaciar
    const [anio, mes, dia] = entrada.split("-").map(Number);
    return new Date(anio, mes - 1, dia);            // nueva fecha (-1 por que llega hasta 11 js.
}
// funcion pura: si el usuario no eligio dificultad por defecto es 1.
export function resolverDificultad(dificultad: string): number
{
    if (dificultad === "")
    {
        return 1;
    }
    return Number(dificultad);
}

//Son dos funciones iguales por que se tiene que marca error si se coloca: number | string.
// funcion pura:
export function mantenerActualizarString(entrada: string , valorAnterior: string): string
{
    if (entrada.trim() === "")
    {
        return valorAnterior;
    }
    else
    {
        return entrada;
    }
}
// funcion pura:
export function mantenerActualizarEntero(entrada: string, valorAnterior: number): number| string
{
    if(entrada==="")
    {
    return valorAnterior;    
    }
    else
    {
    return entrada;
    }
}
//funcion pura, en agregar tarea se elije si la tarea tendra fecha creacion edicion o no.
export function creacionFecha(fechaCreacionus: string, ultimaEdicionus:string, fecha:Date): {fechaCreacion: Date| null, ultimaEdicion: Date| null}
{
let ultimaEdicion,fechaCreacion;
        if(fechaCreacionus === "S")
        { 
         fechaCreacion =fecha;

        } 
        else
        {
            fechaCreacion=null;
        }
        if(ultimaEdicionus === "S")
        { 
           ultimaEdicion =fecha;

        } 
        else
        {
            ultimaEdicion=null;
        }
    return{fechaCreacion,ultimaEdicion}

}
// funciones puras:

export function filtrarPorTitulo(buscar:string,listaDeTareas:Tarea[]):Tarea[]
{
return listaDeTareas.filter(coincideTitulo(buscar));
}

    function coincideTitulo(buscar:string):(elemento:Tarea)=>boolean
    {
    const normalizar = encadenar(sacarEspacios, aMinusculas, sacarTildes);
    return function (elemento:Tarea):boolean
    {
        return normalizar(elemento.titulo).includes(buscar); // Solo el elemento.titulo se normaliza ya que el termino a buscar ya viene normalizado
    } // desde operaciones.ts linea 90.
    }

export function filtrarPorEstado(condicion:string | null,listaDeTareas:Tarea[]):Tarea[]
{
    if(condicion===null)
    {
        return listaDeTareas;
    }
return listaDeTareas.filter(coincideEstado(condicion));
}

    function coincideEstado(condicion:string):(elemento:Tarea)=>boolean
    {
    return function(elemento:Tarea):boolean
    {
     return elemento.estado.codigo === condicion;
    }
    }

export function filtrarPorDescripcion(descripcion:string,listaDeTareas:Tarea[]): Tarea[]
{
return listaDeTareas.filter(coincideDescripcion(descripcion));
}
    function coincideDescripcion(descripcion:string):(elemento:Tarea)=>boolean
    {
    return function(elemento:Tarea):boolean
    {
        if (elemento.descripcion === null)
        {
            return false;
        }
     return elemento.descripcion.toLowerCase().includes(descripcion.toLocaleLowerCase());
    }
    }

export function filtrarPorDificultad(dificultad:number,listaDeTareas:Tarea[]): Tarea[]
{
  return listaDeTareas.filter(coincideDificultad(dificultad));
}
    function coincideDificultad(dificultad:number):(elemento:Tarea)=>boolean
    {
    return function(elemento:Tarea):boolean
    {
     return elemento.dificultad===dificultad;
    }
    }


// funcion pura
export function eliminarPorId(id: string, listaDeTareas: Tarea[]): Tarea[]
{
    return listaDeTareas.filter(distintoId(id));
}
// funcion pura de orden superior que devulve uno por uno los elementos de la tarea que sean diferentes al id de la tarea a eliminar.
function distintoId(id: string): (elemento: Tarea) => boolean
{
    return function (elemento: Tarea): boolean
    {
        return elemento.id !== id;
    };
}