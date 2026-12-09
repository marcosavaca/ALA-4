import { Estado } from "./estado.ts";


export class Cancelada extends Estado
{
    readonly codigo = "C";
    readonly nombre = "Cancelada";

    override estaActiva(): boolean
    {
        return false;
    }
}