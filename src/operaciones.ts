import { pedir,validarDato, validarFecha, validarNumero,encadenar,sacarEspacios,sacarTildes,aMinusculas } from "./entrada.ts";
import { Tarea } from "./tipos.ts";
import {control,resolverEdicionFecha,creacionFecha,filtrarPorDescripcion,filtrarPorDificultad,filtrarPorTitulo,filtrarPorEstado,eliminarPorId} from "./validaciones.ts"
import {imprimirTarea,imprimirSoloTitulos} from "./mostrar.ts";
import type { Interface } from "node:readline/promises";
import { randomUUID } from "node:crypto";
import { escribirArchivo } from "./readwrite.ts";
import { Estado } from "./estado.ts";             // agregar arriba
import { estadoDesde, estados } from "./estados.ts";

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
        return crearTarea(randomUUID(),titulous,descripcionus,estadous,fechaCreacion,ultimaEdicion,vencimiento,Number(dificultadus));
   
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
                    return await imprimirTarea(rl,false,listaDeTareas,ordenarPorCreacion(filtrarPorEstado(null,listaDeTareas)));
                case 2:
                    return await imprimirTarea(rl,false,listaDeTareas,ordenarPorCreacion(filtrarPorEstado("P",listaDeTareas)));
                case 3:
                    return await imprimirTarea(rl,false,listaDeTareas,ordenarPorCreacion(filtrarPorEstado("E",listaDeTareas)));
                case 4:
                    return await imprimirTarea(rl,false,listaDeTareas,ordenarPorCreacion(filtrarPorEstado("T",listaDeTareas)));
                case 5:
                    return await imprimirTarea(rl,false,listaDeTareas,ordenarPorCreacion(filtrarPorEstado("C",listaDeTareas)));
                default:
                    console.log("Ingrese una opcion valida \n");
                    return listaDeTareas;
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
            const titulo= await pedir(rl,"Ingrese el titulo de la tarea a buscar \n",(e)=>validarDato(e,null,true));
            
            // Composicion de funciones, ya que encadenar es de orden superior y reciba mas de 2 funciones como parametros y crea una nueva funcion:
             const normalizar = encadenar(sacarEspacios, aMinusculas, sacarTildes);
              return await imprimirTarea(rl,true,listaDeTareas,filtrarPorTitulo(normalizar(titulo),listaDeTareas));     
        case 2:
            const descripcion= await pedir(rl,"Ingrese la descripcion de la tarea a buscar \n",(e)=>validarDato(e,null,false));
            return await imprimirTarea(rl,true,listaDeTareas,filtrarPorDescripcion(descripcion,listaDeTareas));  
        case 3:
        const dificultad=await pedir(rl,"1 al 3 \n",(e)=>validarNumero(e,1,3));
        return await imprimirTarea(rl,true,listaDeTareas,filtrarPorDificultad(dificultad,listaDeTareas)); 
        
        default:
        return listaDeTareas;
        }
        
    }

//funcion pura.
export function aplicarEdicion(tareaActual: Tarea, titulo: string, descripcion: string | null, estado: Estado, dificultad: number, fechaVencimiento: Date | null , fechaEdicion: Date): Tarea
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

function crearTarea(id: string,titulous: string, descripcionus: string | null, estadous: string | null, fechaCreacion: Date | null, ultimaEdicion: Date| null,vencimiento: string,dificultadus: number)
:Tarea{
    return new Tarea(
            id,
            titulous,
            descripcionus,
            // Se cambia a Estado.
            estadoDesde(estadous),
            fechaCreacion,
            ultimaEdicion,
            resolverEdicionFecha(vencimiento,null),
            Number(dificultadus) || 1
        );

}
// funcion pura, se utiliza para case 4 de index.ts
export function ordenarTareas(listaDeTareas: Tarea[]): Tarea[]
{

    //Se sigue invocando al callback hasta que se acabe la comparacion en todos los elementos del array.
    //funcion de orden superior porque sort tiene un callback.
    return [...listaDeTareas].sort(ordenarPorDificutlad);
}
// funcion pura y  callback para ordenar:
function ordenarPorDificutlad(a: Tarea, b: Tarea):number 
{
  return a.dificultad - b.dificultad;
}


//funcion no pura: pide la tarea a eliminar, escribe el nuevo archivo sin la tarea a eliminar y devulve la nueva lista al menu.
export async function eliminarTarea(rl: Interface, listaDeTareas: Tarea[]): Promise<Tarea[]>
{
    if (control(listaDeTareas))
    {
        return listaDeTareas;
    }
    const titulo = await pedir(rl, "Ingrese el titulo de la tarea a eliminar: \n", (e) => validarDato(e, null, true));
    
    //Composicion de funciones:
    const normalizar = encadenar(sacarEspacios, aMinusculas, sacarTildes);
    const tareasFiltradas = filtrarPorTitulo(normalizar(titulo), listaDeTareas);
    if (tareasFiltradas.length === 0)
    {
        console.log("No hay tareas con ese titulo.\n");
        return listaDeTareas;
    }

    console.log(tareasFiltradas.map(imprimirSoloTitulos).join("\n"));
    const indice = await pedir(rl, "Numero de la tarea a eliminar o 0 para volver \n", (e) => validarNumero(e, 0, tareasFiltradas.length));

    if (indice === 0)
    {
        return listaDeTareas;
    }

    const tareaAEliminar = tareasFiltradas[indice - 1];
    console.log(tareaAEliminar.mostrarDetalle());

    const decision = await pedir(rl, "De verdad queres eliminar esta tarea? (S)i / (N)o \n", (e) => validarDato(e, ["S", "N"], true));
    if (decision === "N")
    {
        return listaDeTareas;
    }
    // Se retorna la listaNueva el cual tiene
    const listaNueva = eliminarPorId(tareaAEliminar.id, listaDeTareas);

    // Escribimos el archivo con la nueva lista:
    const mensaje="Se ha eliminado la tarea \n";
     await escribirArchivo(listaNueva,mensaje);
    
    return listaNueva;
}

export async function obtenerEstadisticas(criterio:number,rl:Interface, listaDeTareas:Tarea[]):Promise<Tarea[]>
{
    if (control(listaDeTareas))
    {
        console.log("Todavia no hay tareas cargadas.\n");
        return listaDeTareas;
    }
    switch(criterio)
    {
    case 1:
     console.log(`La cantidad total de tareas es ${listaDeTareas.length} \n`);
    return listaDeTareas;
    case 2:
     console.log(resumenPor(listaDeTareas, categoriasEstado,"estado"));
    return listaDeTareas;
    case 3:
     console.log(resumenPor(listaDeTareas, categoriasDificultad,"dificultad"));
     return listaDeTareas;
    default:
    return listaDeTareas;
    }
   

}

// Cada categoria: el valor que se guarda en la tarea y el nombre que se muestra.
// Estos readonly a diferencia del array de objetos impide que se puedan inmutar sus atributos ejemplo: categoriasEstado[0].valor=algo no se puede.
type categoria = {  readonly valor: string | number | Estado;  readonly nombre: string };

// Este readonly solom protege que no sea haga: categoriasEstado.push(),etc es decir el tamaño del array.
const categoriasEstado:  categoria[] = estados.map(
// funcion de callback para el map:
(function(estado:Estado):{valor:string,nombre:string}
{
return { valor: estado.codigo, nombre: estado.nombre };
}
));

 const categoriasDificultad: categoria[] = 
[
    { valor: 1, nombre: "Facil" },
    { valor: 2, nombre: "Media" },
    { valor: 3, nombre: "Dificil" },
];


// funcion pura: una linea por categoria con su cantidad y porcentaje.
// atributo es una funcion que dice que dato de la tarea se mira (estado o dificultad).
export function resumenPor(listaDeTareas: Tarea[], categorias: readonly categoria[],atributo: "estado" | "dificultad"): string
{
    //retornamos el mensaje de lineaDeResumen.
    return categorias.map(lineaDeResumen(listaDeTareas, atributo)).join("\n");
}


// funcion pura que devuelve una funcion: arma el mensaje segun categoria
function lineaDeResumen(listaDeTareas: Tarea[],atributo: "estado" | "dificultad"): (categoria: categoria) => string
{
    // funcion callback de .map de resumenPor.
    return function (categoria: categoria): string
    {
        // obtenemos la categoriaEstado o categoriaDificultad y empezcamos a contar cuantas tareas tienen la misma dificultad o estado.
        const cantidad = listaDeTareas.reduce(contarSi(categoria.valor, atributo), 0);
        const porcentaje = (cantidad / listaDeTareas.length) * 100;
        return `${categoria.nombre}: ${cantidad} tareas (${porcentaje.toFixed(1)}%)`;
    };
}

// funcion pura que devuelve el reductor: suma 1 cada vez que la tarea tiene el valor buscado.
function contarSi(valor: string | number| Estado,atributo: "estado" | "dificultad"): (acumulador: number, tarea: Tarea) => number
{
    // funcion de callback del .reduce recordando que primero esta el acumualadro luego la tarea en ese instante hasta llegar al final del array.
    return function (acumulador: number, tarea: Tarea): number
    {
        // si la tarea en el atributo estado o dificultad tiene el mismo valor que el valor de la categoria ejemplo si es diicultad P,E,C,T.
        if (tarea[atributo] === valor)
        {
            return acumulador + 1;
        }
        return acumulador;
    };
}


function ordenarPorCreacion(listaDeTareas:Tarea[]):Tarea[]
{
return [...listaDeTareas].sort(callback); // copia no original
}
function callback(a: Tarea, b: Tarea): number 
{
  let tiempoA: number;
  if (a.fechaCreacion !== undefined && a.fechaCreacion !== null) 
  {
        tiempoA = a.fechaCreacion.getTime();
  } 
  else 
  {
        tiempoA = 0;
  }

  let tiempoB: number;
  if (b.fechaCreacion !== undefined && b.fechaCreacion !== null)
  {
        tiempoB = b.fechaCreacion.getTime();
  }
  else 
  {
        tiempoB = 0;
  }

  return tiempoA - tiempoB;
}