import {esVacio} from "./validaciones.ts";
import {Estado} from "./estado.ts"
export class Tarea
{
     readonly id: string;
    readonly titulo: string;
    readonly descripcion: string | null;
    readonly estado: Estado;
    readonly fechaCreacion: Date | null;
    readonly ultimaEdicion: Date | null;
    readonly fechaVencimiento: Date | null;
    readonly dificultad: number;
    // funcion pura:
    constructor(id:string,titulo: string, descripcion: string | null, estado: Estado, fechaCreacion: Date | null, ultimaEdicion: Date | null, fechaVencimiento: Date | null, dificultad: number)
    {
        this.id=id;
        this.titulo = titulo;
        this.descripcion = descripcion;
        this.estado = estado;
        this.fechaCreacion = fechaCreacion;
        this.ultimaEdicion = ultimaEdicion;
        this.fechaVencimiento = fechaVencimiento;
        this.dificultad = dificultad;
        // congelamos la tarea: a partir de aca nadie puede modificarla, solo crear una nueva con editar.
        Object.freeze(this);
    }
    // funcionn pura.
    editar(nuevoTitulo: string,nuevaDescripcion: string | null, nuevoEstado: Estado,fechaCreacion: Date | null,nuevafechaEdicion: Date | null,  nuevaFechaVencimiento: Date | null, nuevaDificultad: number ): Tarea 
    {
            return new Tarea(
                this.id,
                nuevoTitulo,
                nuevaDescripcion,
                nuevoEstado,
                fechaCreacion,
                nuevafechaEdicion,  
                nuevaFechaVencimiento,
                nuevaDificultad
            );   
    }
 
 //funciion no pura xD:
mostrarDetalle(): void 
{
  console.log(`Titulo: ${this.titulo}`);
  console.log(`Estado: ${this.estado.nombre}`);
  console.log(`Dificultad: ${diccionario[this.dificultad]}`);
  console.log(esVacio(this.descripcion, "Descripcion"));
  console.log(esVacio(this.fechaCreacion, "Fecha de creacion"));
  console.log(esVacio(this.ultimaEdicion, "Ultima edicion"));
  console.log(esVacio(this.fechaVencimiento, "Fecha de vencimiento"));
}
}

type Diccionario={
 [nivel:number]:string;
}
const diccionario:Diccionario={
    1:"🌕🌑🌑",
    2:"🌕🌕🌑",
    3:"🌕🌕🌕"
};