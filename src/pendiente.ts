import { Estado } from "./estado.ts";


export class Pendiente extends Estado
{
    readonly codigo = "P";
    readonly nombre = "Pendiente";

    estaActiva(): boolean
    {
        return true;
    }
}