import type { Interface } from "node:readline/promises";

// Al colocar: <T> los atributos tipo T pueden tener el valor que se elija o undefined ejemplo: const variable: Resultado<number>{ok:false,valor:2};
type Resultado<T> = { ok: boolean; valor?: T; error?:string} // ? significa es opcional puede ser undefined.


//Funcion inpura y de orden superior ya que ingresa como parametro una funcion.
export async function pedir<T>(rl: Interface, mensaje: string, validar: (entrada:string) => Resultado<T>): Promise<T>
{   
    try
    {
        const entrada = await rl.question(mensaje);
        const resultado=validar(entrada);
        if (resultado.ok && resultado.valor !== undefined) 
        {
            return resultado.valor;
        }
         console.log(resultado.error);
        
    }
    catch(error)
    {
        throw new Error(`No se pudo leer la entrada: ${error}`);
    }
    //Llamada recursion sin while.
     return pedir(rl, mensaje, validar);
}
// funcion pura, se elije como retorno Resultado<string> ya que Resultado esta definido Resultado<T> entonces en este caso devuelve string o undefined.
export function validarDato(entrada: string, opcionesValidas: string[] | null, obligatorio: boolean): Resultado<string>
{
    if (opcionesValidas)
    {
        const mayusculas = entrada.toLocaleUpperCase();
        if (opcionesValidas.includes(mayusculas))
        {
            return { ok: true, valor: mayusculas };
        }
        else
        {
            return { ok: false, error: `Opcion no valida. Ingresa: ${opcionesValidas.join(", ")}.\n` };
        }
    }
    else
    {
        if (entrada.trim() !== "" || !obligatorio)
        {
            return { ok: true, valor: entrada };
        }
        else
        {
            return { ok: false, error: "Este campo no puede estar vacío.\n" };
        }
    }
}
// funcion pura, Se devuelve objeto tipo Resultado que es string o undefined
export function validarFecha(entrada: string, editar: boolean, hoy: Date): Resultado<string>
{

    // El usuario esta en creacion de tarea y quiere omitir la fecha vencimiento, o si el usuario esta en editar y tambien quiere omitir resolverEdicionFecha se encarga
    if (entrada === "")
    {
        return { ok: true, valor: "" };
    }
    //el usuario esta en editar y quiere dejar en blanco la fecha, en creacion es inalido el dejar en blanco.
    if (entrada.trim() === "" && editar)
    {
        return { ok: true, valor: " " };
    }

    // El usuario esta en creacion de tarea para fecha vencimiento o editar fecha vencimiento y vemos si tiene el fomato corecto:
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entrada))
    {
        return { ok: false, error: "Formato no válido. Usa el formato AAAA-MM-DD o presiona Enter para omitir.\n" };
    }

    const arrayFecha = entrada.split("-").map(Number);
    const anio=arrayFecha[0];
     const mes=arrayFecha[1];
    const dia=arrayFecha[2];
    // Pasamos a Date para utilizar getTime, getFullYar, getMonth, getDate  que el primero es para pasar de milisegundos en este caso sin hora.
    // Los otros tres es para ver si la fecha es valida ejemplo 30 de febrero no existe y se pasa al siguiente mes y es diferente 
   // a lo que paso el usuario.
    const fecha = new Date(anio, mes - 1, dia);
    if (fecha.getFullYear() !== anio || fecha.getMonth() !== mes - 1 || fecha.getDate() !== dia)
    {
        return { ok: false, error: "Mes y/o día no válidos\n" };
    }
    // Si la fecha de hoy es mayor a la fecha de vencimiento entonces es invaldia.
    const fechaSinHora=new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
    if (fecha < fechaSinHora)
    {
        return { ok: false, error: "La fecha debe ser mayor o igual a la de hoy.\n" };
    }
    else
    {
        return { ok: true, valor: entrada };
    }
}

//funcion pura, es solo para opciones de menu y no propiedades de la tarea.
export function validarNumero(entrada: string, min: number, max: number ): Resultado<number>
{
    const texto = entrada.trim();
    const numero = Number(texto);
        //
        if (texto !== "" && !isNaN(numero) && numero >= min && numero <= max)
        {
            return { ok: true, valor: numero };
        }
        else
        {
            return { ok: false, error: `Ingrese un numero entre ${min} y ${max}.\n` };
        }
    
}


// composicion de funciones:
export function encadenar(primera: (entrada: string) => string,  segunda: (entrada: string) => string, tercera: (entrada: string) => string): (entrada: string) => string {
    return function (entrada: string): string 
    {
        const paso1 = primera(entrada);
        const paso2 = segunda(paso1);
        return tercera(paso2);
    };
}


export function sacarTildes(entrada: string): string {
    return entrada.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
export function sacarEspacios(entrada:string):string
{
    return entrada.trim();
}
export function aMinusculas(entrada:string):string
{
    return entrada.toLocaleLowerCase();
}