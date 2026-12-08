import { Estado } from "./estado.ts";


export class Cancelada extends Estado
{
    readonly codigo = "C";
    readonly nombre = "Cancelada";

    estaActiva(): boolean
    {
        return true;
    }
}