import { Estado } from "./estado.ts";


export class Terminada extends Estado
{
    readonly codigo = "T";
    readonly nombre = "Terminada";

    override estaActiva(): boolean
    {
        return false;
    }
}