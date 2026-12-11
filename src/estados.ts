import { Estado } from "./estado.ts";
import { Pendiente } from "./pendiente.ts";
import { EnCurso } from "./encurso.ts";
import { Terminada } from "./terminada.ts";
import { Cancelada } from "./cancelada.ts";

//Ninguna de las subclases tiene constructor, solo las creamos las guardamos en el array y la relacionamos conn lo que viene en taks.json y lo del usuario.
const pendiente = new Pendiente();
const enCurso =  new EnCurso();
const terminada = new Terminada();
const cancelada = new Cancelada();

export const estados:Estado[]=[pendiente,enCurso,terminada,cancelada];
// Como puede venir escrito el estado en el archivo o por teclado del usuario y a que subclase corresponde.
type EstadoPorTexto={ [texto: string]: Estado };
const estadoPorTexto:EstadoPorTexto=
{
    "P": pendiente, "PENDING": pendiente,
    "E": enCurso,   "IN-PROGRESS": enCurso,
    "T": terminada, "FINISHED": terminada,
    "C": cancelada, "CANCELED": cancelada,
};



// Devuelve el estado que corresponde a un texto ("P", "PENDING"
 //Es unknow por que se usa en parsearTarea cuando se esta leyendo el archivo taks.json y puede venir undefined,etc.
 // Esta en editar,agregar y cargarTareas para parsear.
export function estadoDesde(texto: unknown): Estado
{
    // Si el tipo es string de la propiedad y se puede relacionar con uno del diccionario entonces devuelve la subclase correspondiente.
    if (typeof texto === "string" && estadoPorTexto[texto.toUpperCase()] !== undefined)
    {
        return estadoPorTexto[texto.toUpperCase()];
    }
    // Por defecto se devuelve pendiente como por ejemplo si texto===null, ya que esta funcion solo se usa 
    return pendiente;
}