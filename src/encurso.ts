import { Estado } from "./estado.ts";


export class EnCurso extends Estado
{
    readonly codigo = "E";
    readonly nombre = "En curso";

    override estaActiva(): boolean
    {
        return true;
    }
}