import { Interface } from "node:readline";
import { Tarea}from "./tipos.ts"
import { Estado } from "./estado.ts";
import { control } from "./validaciones.ts";
import { estados } from "./estados.ts";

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
(function(estado:Estado):{valor:Estado,nombre:string}
{
return { valor: estado, nombre: estado.nombre };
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