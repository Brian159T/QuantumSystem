import dbPg from '../../DB/pg';
import error from '../../middleware/errors';
import embeddings from '../../embeddings';

const TABLA = 'Asistencias_Viales';
const CAMPO_ID = 'id_asistencia_vial';
const SERVICIOS = [
    'Traslado a la estación de carga más cercana',
    'Servicio móvil para neumáticos',
    'Coordinación con taller autorizado',
    'Traslado a taller autorizado',
] as const;
const CAMPOS = [
    'id_asistencia_vial',
    'Nombre_Empresa',
    'Servicio',
    'Precio_Bs',
    'Nro_de_celular',
    'id_usuario',
];
const CAMPOS_SQL = CAMPOS.map((campo) => `"${campo}"`).join(', ');

interface AsistenciaEntrada {
    Nombre_Empresa?: unknown;
    Servicio?: unknown;
    Precio_Bs?: unknown;
    Nro_de_celular?: unknown;
}

function textoObligatorio(valor: unknown, campo: string, maximo: number): string {
    if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > maximo) {
        throw error(`${campo} es obligatorio y no puede exceder ${maximo} caracteres`, 400);
    }
    return valor.trim();
}

function servicioValido(valor: unknown): string {
    if (typeof valor !== 'string' || !SERVICIOS.includes(valor as (typeof SERVICIOS)[number])) {
        throw error('El servicio de asistencia seleccionado no es valido', 400);
    }
    return valor;
}

function precioValido(valor: unknown): number {
    const precio = typeof valor === 'number' ? valor : Number(valor);
    if (!Number.isFinite(precio) || precio < 0) {
        throw error('El precio debe ser un numero no negativo', 400);
    }
    return precio;
}

function celularValido(valor: unknown): string {
    const celular = textoObligatorio(valor, 'Nro_de_celular', 25);
    if (!/^[+\d][\d\s().-]{5,24}$/.test(celular)) {
        throw error('El numero de celular no tiene un formato valido', 400);
    }
    return celular;
}

function validarId(id: number): void {
    if (!Number.isInteger(id) || id <= 0) throw error('El identificador no es valido', 400);
}

function camposPublicos(fila: any): any {
    if (!fila) return fila;
    const copia = { ...fila };
    copia.id_asistencia_vial = Number(copia.id_asistencia_vial);
    copia.Precio_Bs = Number(copia.Precio_Bs);
    delete copia.embedding;
    delete copia.id_usuario;
    return copia;
}

export default function (dbInyectada?: any) {
    const db = dbInyectada || dbPg;

    function propios(idUsuario: number) {
        return db
            .ejecutar(
                `SELECT ${CAMPOS_SQL}
                 FROM "${TABLA}"
                 WHERE "id_usuario" = $1
                 ORDER BY "id_asistencia_vial" DESC`,
                [idUsuario]
            )
            .then((filas: any[]) => filas.map(camposPublicos));
    }

    function disponibles() {
        return db
            .ejecutar(
                `SELECT "${CAMPO_ID}", "Nombre_Empresa", "Servicio", "Precio_Bs", "Nro_de_celular"
                 FROM "${TABLA}"
                 ORDER BY "Nombre_Empresa", "Servicio"`
            )
            .then((filas: any[]) => filas.map(camposPublicos));
    }

    async function agregar(idUsuario: number, body: AsistenciaEntrada) {
        const asistencia = prepararNueva(body);
        const literal = await embeddings.embeddingDeFila(TABLA, asistencia);
        const filas = await db.ejecutar(
            `INSERT INTO "${TABLA}"
                ("Nombre_Empresa", "Servicio", "Precio_Bs", "Nro_de_celular", "id_usuario", "embedding")
             VALUES ($1, $2, $3, $4, $5, $6::vector)
             RETURNING ${CAMPOS_SQL}`,
            [
                asistencia.Nombre_Empresa,
                asistencia.Servicio,
                asistencia.Precio_Bs,
                asistencia.Nro_de_celular,
                idUsuario,
                literal,
            ]
        );
        return camposPublicos(filas[0]);
    }

    async function actualizar(id: number, idUsuario: number, body: AsistenciaEntrada) {
        validarId(id);
        const actual = await db.ejecutar(
            `SELECT * FROM "${TABLA}" WHERE "${CAMPO_ID}" = $1 AND "id_usuario" = $2`,
            [id, idUsuario]
        );
        if (!actual[0]) throw error('Servicio no encontrado o no pertenece al auxiliar vial', 404);

        const asistencia = prepararNueva({
            Nombre_Empresa: body.Nombre_Empresa ?? actual[0].Nombre_Empresa,
            Servicio: body.Servicio ?? actual[0].Servicio,
            Precio_Bs: body.Precio_Bs ?? actual[0].Precio_Bs,
            Nro_de_celular: body.Nro_de_celular ?? actual[0].Nro_de_celular,
        });
        const literal = await embeddings.embeddingDeActualizacion(TABLA, actual[0], asistencia);
        const filas = await db.ejecutar(
            `UPDATE "${TABLA}"
             SET "Nombre_Empresa" = $1,
                 "Servicio" = $2,
                 "Precio_Bs" = $3,
                 "Nro_de_celular" = $4,
                 "embedding" = $5::vector
             WHERE "${CAMPO_ID}" = $6 AND "id_usuario" = $7
             RETURNING ${CAMPOS_SQL}`,
            [
                asistencia.Nombre_Empresa,
                asistencia.Servicio,
                asistencia.Precio_Bs,
                asistencia.Nro_de_celular,
                literal,
                id,
                idUsuario,
            ]
        );
        return camposPublicos(filas[0]);
    }

    async function eliminar(id: number, idUsuario: number) {
        validarId(id);
        const resultado = await db.ejecutar(
            `DELETE FROM "${TABLA}"
             WHERE "${CAMPO_ID}" = $1 AND "id_usuario" = $2`,
            [id, idUsuario]
        );
        if (resultado.rowCount === 0) {
            throw error('Servicio no encontrado o no pertenece al auxiliar vial', 404);
        }
    }

    return { propios, disponibles, agregar, actualizar, eliminar };
}

function prepararNueva(body: AsistenciaEntrada): Record<string, any> {
    return {
        Nombre_Empresa: textoObligatorio(body.Nombre_Empresa, 'Nombre_Empresa', 150),
        Servicio: servicioValido(body.Servicio),
        Precio_Bs: precioValido(body.Precio_Bs),
        Nro_de_celular: celularValido(body.Nro_de_celular),
    };
}
