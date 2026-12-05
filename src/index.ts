import{pedir,validarDato,validarFecha,validarNumero} from "./entrada.ts"
import {verTareas, agregarTarea, buscarTareas,ordenarTareas,eliminarTarea,obtenerEstadisticas, verRelacionadas } from "./operaciones.ts";
import { Tarea } from "./tipos.ts";
import { cargarTareas,escribirArchivo } from "./readwrite.ts";
import { createInterface,Interface } from "node:readline/promises";
import {imprimirTarea} from "./mostrar.ts";
import { filtrarPorDescripcion, filtrarPorTitulo } from "./validaciones.ts";
import { listarPrioridadAlta, tareasRelacionadas, tareasVencidas } from "./consultas.ts";
import { verify } from "node:crypto";



//funcion no pura:
async function menu(rl:Interface,listaDeTareas:Tarea[]): Promise<void> 
{
        console.log("¡Hola Olivia!\n");
        console.log("¿Que deseas hacer?:\n");
        console.log("[1] Ver mis Tareas\n");
        console.log("[2] Buscar una Tarea\n");
        console.log("[3] Agregar una Tarea\n");
        console.log("[4] Ordenar tareas por dificultad \n");
        console.log("[5] Eliminar una tarea(permanentemente)\n");
        console.log("[6] Obtener estadisticas de las tareas\n");
        console.log("[0] Salir\n");
        // pedir es funcion de orden superior aunque se llame a la funcion con los parametros ya que se hace un puente (e)=>.
        const opcion= await pedir(rl,">\n",(e)=>validarNumero(e,0,4));
        switch (opcion) 
        {
            case 1: 
            //recursividad, no es funcion de orden superior.
            return menu(rl,await verTareas(rl, listaDeTareas));
            case 2:
           //recursividad, no es funcion de orden superior.
            return menu(rl,await buscarTareas(rl,listaDeTareas)); 
            case 3: 
                // Aca se cumple la inmutabilidad ya que es una copia listaNueva y no es la original.
                const listaNueva = [...listaDeTareas, await agregarTarea(rl)]; 
                // escribir archivo:
                const {mensaje}= await escribirArchivo(listaNueva);
                if(mensaje===null)
                {
                console.log("¡Datos guardados!\n");
                }
                else
                {
                    console.log(`${mensaje} \n`);
                }
                //recursividad, no es funcion de orden superior.
                return menu(rl,listaNueva);
            case 4:
                return menu(rl, await imprimirTarea(rl, false, listaDeTareas, ordenarTareas(listaDeTareas)));
            case 5:
                return menu(rl,await eliminarTarea(rl, listaDeTareas))
            case 6:
                const criterio=pedir(rl,"(1):Total de tareas,(2):Porcentaje segun estado,(3):Porcentaje segun dificultad \n",(e)=>validarNumero(e,1,3));
                return menu(rl,await obtenerEstadisticas(Number(criterio),rl, listaDeTareas))
            case 7:
                console.log("Que desea hacer: \n");
                console.log("1: Listar tareas prioridad alta(pendientes/En curso) y con cercania a fecha vencimiento \n");
                console.log("2: Tareas relacionadas segun su titulo descripcion \n");
                console.log("3: Listar tareas vencidas \n");
                const consulta=pedir(rl,"\n",(e)=>validarNumero(e,1,3));
                switch(Number(consulta))
                {
                case 1:
                return menu(rl,listarPrioridadAlta(listaDeTareas));
                case 2:
                return menu(rl, await verRelacionadas(rl,listaDeTareas));
                case 3:
                return menu(rl,tareasVencidas(listaDeTareas));
                }

            case 0: 
                return;
             break;
            default: 
            console.log("Ingrese una opcion valida");
            return menu(rl, listaDeTareas);
        }
    }
const rl = createInterface({ input: process.stdin, output: process.stdout });
try
{
    await menu(rl, await cargarTareas());
}
catch (error)
{
    console.log(`Ocurrio un error inesperado: ${error}`);
}
finally
{
    rl.close();
}




