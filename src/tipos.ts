import {esVacio} from "./validaciones.ts";

export class Tarea
{
    readonly titulo: string;
    readonly descripcion: string | null;
    readonly estado: string;
    readonly fechaCreacion: Date | null;
    readonly ultimaEdicion: Date | null;
    readonly fechaVencimiento: Date | null;
    readonly dificultad: number;
    // funcion pura:
    constructor(titulo: string, descripcion: string | null, estado: string, fechaCreacion: Date | null, ultimaEdicion: Date | null, fechaVencimiento: Date | null, dificultad: number)
    {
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
    editar(nuevoTitulo: string,nuevaDescripcion: string | null, nuevoEstado: string,fechaCreacion: Date | null,nuevafechaEdicion: Date | null,  nuevaFechaVencimiento: Date | null, nuevaDificultad: number ): Tarea 
    {
            return new Tarea(
                nuevoTitulo,
                nuevaDescripcion,
                nuevoEstado,
                fechaCreacion,
                nuevafechaEdicion,  
                nuevaFechaVencimiento,
                nuevaDificultad
            );   
    }
 
    //funciion no pura:
    mostrarDetalle():void
    {
        console.log("Esta es la tarea que elegiste: \n");
        console.log(`Titulo: ${this.titulo} \n`);
        console.log(`Dificultad: ${this.dificultad} \n`);
        console.log(esVacio(this.descripcion,"Descripcion"));
        console.log(esVacio(this.fechaCreacion,"Fecha de creacion"));
        console.log(esVacio(this.ultimaEdicion,"Ultima edicion"));
        console.log(esVacio(this.fechaVencimiento,"Fecha de vencimiento"));

    }
}
