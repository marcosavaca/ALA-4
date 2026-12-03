import { pedir,validarDato, validarFecha, validarNumero,encadenar,sacarEspacios,sacarTildes,aMinusculas } from "./entrada.ts";
import { Tarea } from "./tipos.ts";
import {control,resolverEdicionFecha,creacionFecha,filtrarPorDescripcion,filtrarPorDificultad,filtrarPorTitulo,filtrarPorEstado} from "./validaciones.ts"
import {imprimirTarea} from "./mostrar.ts";
import type { Interface } from "node:readline/promises";

//funcion no pura
export async function agregarTarea(rl:Interface):Promise<Tarea> 
    {
        
        console.log("Estas creando una nueva tarea.\n");
         const titulous=await pedir(rl, "1. Título:\n", (e) => validarDato(e, null, true));
         const descripcionus= await pedir(rl,"2. Descripción:\n",(e) =>validarDato(e,null,false));
            //Los que no pueden ser vascios y tienen valores por defecto a opciones validas se les coloca "".
         const estadous=await pedir(rl,"3. Estado ([P]endiente/[E]n curso/[T]erminada/[C]ancelada):\n",(e)=>validarDato(e,["P", "E", "T", "C",""],true));
         const vencimiento = await pedir(rl,"4.Ingrese fecha de vencimiento (AAAA-MM-DD) o presione Enter para omitir:\n",(e)=>validarFecha(e,false,new Date()));
         const dificultadus = await pedir(rl,"5. Dificultad ([1]/[2]/[3]):\n",(e)=>validarDato(e,["1", "2", "3",""],true));
         const fechaCreacionus = await pedir(rl,"6.¿Desea agregar fecha de creación? [S]í / [N]o:\n",(e)=>validarDato(e, ["S", "N"],false));
         const ultimaEdicionus = await pedir(rl,"7.¿Desea agregar fecha de edicion? [S]í / [N]o:\n",(e)=>validarDato(e, ["S", "N"],false));
         const{ fechaCreacion, ultimaEdicion }=creacionFecha(fechaCreacionus,ultimaEdicionus,new Date()); 
        //converitmos en number dificultadus ya que validarDato devuelve solo string aunque vuelve como numero es string
        return crearTarea(titulous,descripcionus,estadous,fechaCreacion,ultimaEdicion,vencimiento,Number(dificultadus))
   
    }


// funcion no pura:
export async function verTareas(rl:Interface,listaDeTareas: Tarea[]): Promise<Tarea[]>
    {
            if (control(listaDeTareas))
            {
            return listaDeTareas;
            }
            console.log("¿Que tareas deseas ver?:\n");
            console.log("[1] Todas \n");
            console.log("[2] Pendientes \n");
            console.log("[3] En curso \n");
            console.log("[4] Terminadas \n");
            console.log("[5] Canceladas \n");
            console.log("[0] Volver \n");
            const opcion= await pedir(rl,">\n",(e)=>validarNumero(e,0,5));
            if (opcion===0)
            { 
            return listaDeTareas;
            }

            switch(opcion)
            {
                case 1:
                    return await imprimirTarea(rl,false,listaDeTareas,filtrarPorEstado(null,listaDeTareas));
                    break;
                case 2:
                    return await imprimirTarea(rl,false,listaDeTareas,filtrarPorEstado("P",listaDeTareas));
                    break;
                case 3:
                    return await imprimirTarea(rl,false,listaDeTareas,filtrarPorEstado("E",listaDeTareas));
                    break;
                case 4:
                    return await imprimirTarea(rl,false,listaDeTareas,filtrarPorEstado("T",listaDeTareas));
                    break;
                case 5:
                    return await imprimirTarea(rl,false,listaDeTareas,filtrarPorEstado("C",listaDeTareas));
                    break;
                default:
                    console.log("Ingrese una opcion valida \n");
                    return listaDeTareas;
                    break;
            }
       
    }
//funcion no pura viene llama a impirmir tarea y despues detalletarea
export async function buscarTareas(rl:Interface, listaDeTareas:Tarea[]): Promise< Tarea[]>
{
       if (control(listaDeTareas))
        {
         return listaDeTareas;
        }
        console.log("Que desea hacer?:\n");
        console.log("1: Buscar por titulo \n");
        console.log("2: Buscar por descripcion \n");
        console.log("3: Buscar por dificultad \n");
        const opcion=await pedir(rl,">\n",(e)=>validarNumero(e,1,3));
        switch(opcion)
        {
         case 1:
            const titulo= await pedir(rl,"Ingrese el titulo de la tarea a buscar \n",(e)=>validarDato(e,null,false));
            
            // Composicion de funciones, ya que encadenar es de orden superior y reciba mas de 2 funciones como parametros y crea una nueva funcion:
             const normalizar = encadenar(sacarEspacios, aMinusculas, sacarTildes);
              return await imprimirTarea(rl,true,listaDeTareas,filtrarPorTitulo(normalizar(titulo),listaDeTareas));     
            break;
        case 2:
            const descripcion= await pedir(rl,"Ingrese la descripcion de la tarea a buscar \n",(e)=>validarDato(e,null,false));
            return await imprimirTarea(rl,true,listaDeTareas,filtrarPorDescripcion(descripcion,listaDeTareas));  
            break;
        case 3:
        const dificultad=await pedir(rl,"1 al 3 \n",(e)=>validarNumero(e,1,3));
        return await imprimirTarea(rl,true,listaDeTareas,filtrarPorDificultad(dificultad,listaDeTareas)); 
            break;
        
        default:
        return listaDeTareas;
        break;
        }
        
    }

//funcion pura.
export function aplicarEdicion(tareaActual: Tarea, titulo: string, descripcion: string | null, estado: string, dificultad: number, fechaVencimiento: Date | null , fechaEdicion: Date): Tarea
{
    return tareaActual.editar(
        titulo,
        descripcion,
        estado,
        tareaActual.fechaCreacion,
        fechaEdicion,
        fechaVencimiento,
        dificultad
    );
}

function crearTarea(titulous: string, descripcionus: string | null, estadous: string | null, fechaCreacion: Date | null, ultimaEdicion: Date| null,vencimiento: string,dificultadus: number)
:Tarea{
    return new Tarea(
            titulous,
            descripcionus,
            estadous ||"P",
            fechaCreacion,
            ultimaEdicion,
            resolverEdicionFecha(vencimiento,null),
            Number(dificultadus) || 1
        );

}
// funcion pura, se utiliza para case 4 de index.ts
export function ordenarTareas(criterio: number, listaDeTareas: Tarea[]): Tarea[]
{
    // Primero se invoca a comparadorPor con el criterio
    // Segundo comparadoPor devulve el callback.
    // Luego se sigue invocando al callback hasta que se acabe la comparacion en todos los elementos del array.
    //funcion de orden superior porque sort tiene un callback que es devuelto por compararPor.
    return [...listaDeTareas].sort(comparadorPor(criterio));
}
function compararFechas(a: Date | null, b: Date | null): number
{
    if (a === null && b === null)
    {
        return 0;
    }
    if (a === null)
    {
        return 1;
    }
    if (b === null)
    {
        return -1;
    }
    return a.getTime() - b.getTime();
}

type Alfabetico={
   [estado:string]:number;
}
const variableComparacion:Alfabetico={
P:1,
E:2,
T:3,  // De esta forma si se compara una pendiente con una terminada entonces el elemento pendiente pasa a estar en los primeros puestos.
C:4 // Ya que el .sort >0  entonces a mayor que b y pasa despues, <0 a menor que b y pasa antes, ===0 entonces son iguales se deja como esta.
};
//funcion que devuelve funciones, HOF:
export function comparadorPor(criterio: number):(a:Tarea,b:Tarea)=>number
{
    if (criterio === 1)
    {
        return function(a: Tarea, b: Tarea):number {
            return variableComparacion[a.estado]-variableComparacion[b.estado];
        };
    }
    else if (criterio === 2)
    {
        return function(a: Tarea, b: Tarea):number {
            return a.dificultad - b.dificultad;
        };
    }
    else
    {
        return function(a: Tarea, b: Tarea):number {
            return compararFechas(a.fechaCreacion, b.fechaCreacion);
        };
    }
}

