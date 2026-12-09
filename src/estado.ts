
 //Cada subclase define su codigo, su nombre y si la tarea todavia necesita atencion,
 //asi el resto del programa le pregunta al estado en vez de comparar letras con if.

export abstract class Estado
{
    //Letra que se guarda en el archivo: P, E, T o C. 
    abstract readonly codigo: string;
    //Lo que se muestra al usuario. 
    abstract readonly nombre: string;

   // es un metodo para saber si esta activa es decir pendiente o en curso, las subclases Pendiente,enCurso devuelven true. 
   //Con este metodo se aplica polimorfismo ya que cada subclase la reescribe devolviendo false/ true dependiendo la subclase.
    abstract estaActiva(): boolean;

    
     //JSON.stringify llama a este metodo al guardar la tarea y cada objeto enCurso,terminada,etc la tienen por que la heredan con el extends.
     //en el archivo se escribe solo el codigo ("P") y no el objeto entero, es decir estado:{codigo:"algo",nombre:"algo"} si no que estado:"P" y listo.
    toJSON(): string
    {
        return this.codigo;
    }
}