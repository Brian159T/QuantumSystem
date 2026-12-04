import dbPg from '../../DB/pg';
import error from '../../middleware/errors';
import embeddings from '../../embeddings';

const TABLA = 'Productos';
const CAMPO_ID = 'id_Productos';
const CATEGORIAS = [
    'Exclusivos de vehículos eléctricos',
    'Carrocería e iluminación',
    'Accesorios de carga',
] as const;
const CAMPOS = [
    'id_Productos',
    'Nombre_Tienda',
    'Nombre_Producto',
    'Categoria',
    'Precio_Producto_(BS)',
    'Stock',
    'Disponible',
    'Latitud',
    'Longitud',
    'id_usuario',
];
const CAMPOS_SQL = CAMPOS.map((campo) => `"${campo}"`).join(', ');

interface ProductoEntrada {
    Nombre_Tienda?: unknown;
    Nombre_Producto?: unknown;
    Categoria?: unknown;
    'Precio_Producto_(BS)'?: unknown;
    Stock?: unknown;
    Disponible?: unknown;
    Latitud?: unknown;
    Longitud?: unknown;
}

function textoObligatorio(valor: unknown, campo: string, maximo: number): string {
    if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > maximo) {
        throw error(`${campo} es obligatorio y no puede exceder ${maximo} caracteres`, 400);
    }
    return valor.trim();
}

function categoriaValida(valor: unknown): string {
    if (typeof valor !== 'string' || !CATEGORIAS.includes(valor as (typeof CATEGORIAS)[number])) {
        throw error('La categoria seleccionada no es valida', 400);
    }
    return valor;
}

function numeroNoNegativo(valor: unknown, campo: string): number {
    const numero = typeof valor === 'number' ? valor : Number(valor);
    if (!Number.isFinite(numero) || numero < 0) {
        throw error(`${campo} debe ser un numero no negativo`, 400);
    }
    return numero;
}

function stockValido(valor: unknown): number {
    const stock = numeroNoNegativo(valor, 'Stock');
    if (!Number.isInteger(stock)) {
        throw error('Stock debe ser un numero entero', 400);
    }
    return stock;
}

function coordenada(valor: unknown, campo: string, minimo: number, maximo: number): number | null {
    if (valor === undefined || valor === null || valor === '') return null;
    const numero = Number(valor);
    if (!Number.isFinite(numero) || numero < minimo || numero > maximo) {
        throw error(`${campo} debe estar entre ${minimo} y ${maximo}`, 400);
    }
    return numero;
}

function disponible(valor: unknown, stock: number): boolean {
    if (valor === undefined) {
        return stock > 0;
    }
    if (typeof valor !== 'boolean') {
        throw error('Disponible debe ser booleano', 400);
    }
    return stock === 0 ? false : valor;
}

function validarId(id: number): void {
    if (!Number.isInteger(id) || id <= 0) throw error('El identificador no es valido', 400);
}

function camposPublicos(fila: any): any {
    if (!fila) return fila;
    const copia = { ...fila };
    copia.id_Productos = Number(copia.id_Productos);
    copia['Precio_Producto_(BS)'] = Number(copia['Precio_Producto_(BS)']);
    copia.Stock = Number(copia.Stock);
    if (copia.Latitud !== null && copia.Latitud !== undefined) copia.Latitud = Number(copia.Latitud);
    if (copia.Longitud !== null && copia.Longitud !== undefined) copia.Longitud = Number(copia.Longitud);
    delete copia.embedding;
    delete copia.id_usuario;
    return copia;
}

export default function (dbInyectada?: any) {
    const db = dbInyectada || dbPg;

    function disponibles() {
        return db
            .ejecutar(
                `SELECT ${CAMPOS_SQL.replace(', "id_usuario"', '')}
                 FROM "${TABLA}"
                 WHERE "Disponible" = TRUE AND "Stock" > 0
                 ORDER BY "id_Productos" DESC`
            )
            .then((filas: any[]) => filas.map(camposPublicos));
    }

    function tiendas() {
        return db
            .ejecutar(
                `SELECT DISTINCT BTRIM("Nombre_Tienda") AS "Nombre_Tienda"
                 FROM "${TABLA}"
                 WHERE "Disponible" = TRUE
                   AND "Stock" > 0
                   AND NULLIF(BTRIM("Nombre_Tienda"), '') IS NOT NULL
                 ORDER BY "Nombre_Tienda"`
            )
            .then((filas: any[]) => filas.map((fila) => fila.Nombre_Tienda));
    }

    function tiendasMapa() {
        return db
            .ejecutar(
                `SELECT BTRIM("Nombre_Tienda") AS "Nombre_Tienda",
                        "Latitud",
                        "Longitud",
                        COUNT(*)::int AS "productosDisponibles"
                 FROM "${TABLA}"
                 WHERE "Disponible" = TRUE
                   AND "Stock" > 0
                   AND NULLIF(BTRIM("Nombre_Tienda"), '') IS NOT NULL
                   AND "Latitud" IS NOT NULL
                   AND "Longitud" IS NOT NULL
                 GROUP BY BTRIM("Nombre_Tienda"), "Latitud", "Longitud"
                 ORDER BY BTRIM("Nombre_Tienda")`
            )
            .then((filas: any[]) => filas.map((fila) => ({
                Nombre_Tienda: fila.Nombre_Tienda,
                Latitud: Number(fila.Latitud),
                Longitud: Number(fila.Longitud),
                productosDisponibles: Number(fila.productosDisponibles),
            })));
    }

    function porTienda(nombreTienda: unknown) {
        const tienda = textoObligatorio(nombreTienda, 'Nombre_Tienda', 100);
        return db
            .ejecutar(
                `SELECT ${CAMPOS_SQL.replace(', "id_usuario"', '')}
                 FROM "${TABLA}"
                 WHERE BTRIM("Nombre_Tienda") = $1
                   AND "Disponible" = TRUE
                   AND "Stock" > 0
                 ORDER BY "Categoria", "Nombre_Producto"`,
                [tienda]
            )
            .then((filas: any[]) => filas.map(camposPublicos));
    }

    function propios(idUsuario: number) {
        return db
            .ejecutar(
                `SELECT ${CAMPOS_SQL}
                 FROM "${TABLA}"
                 WHERE "id_usuario" = $1
                 ORDER BY "id_Productos" DESC`,
                [idUsuario]
            )
            .then((filas: any[]) => filas.map(camposPublicos));
    }

    async function agregar(idUsuario: number, body: ProductoEntrada) {
        const producto = prepararNuevo(body);
        const literal = await embeddings.embeddingDeFila(TABLA, producto);
        const filas = await db.ejecutar(
            `INSERT INTO "${TABLA}"
                ("Nombre_Tienda", "Nombre_Producto", "Categoria", "Precio_Producto_(BS)", "Stock", "Disponible", "Latitud", "Longitud", "id_usuario", "embedding")
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::vector)
             RETURNING ${CAMPOS_SQL}`,
            [
                producto.Nombre_Tienda,
                producto.Nombre_Producto,
                producto.Categoria,
                producto['Precio_Producto_(BS)'],
                producto.Stock,
                producto.Disponible,
                producto.Latitud,
                producto.Longitud,
                idUsuario,
                literal,
            ]
        );
        return camposPublicos(filas[0]);
    }

    async function unoPropio(id: number, idUsuario: number): Promise<any> {
        validarId(id);
        const filas = await db.ejecutar(
            `SELECT ${CAMPOS_SQL}
             FROM "${TABLA}"
             WHERE "${CAMPO_ID}" = $1 AND "id_usuario" = $2`,
            [id, idUsuario]
        );
        return camposPublicos(filas[0]);
    }

    async function actualizar(id: number, idUsuario: number, body: ProductoEntrada) {
        const actual = await db.ejecutar(
            `SELECT * FROM "${TABLA}" WHERE "${CAMPO_ID}" = $1 AND "id_usuario" = $2`,
            [id, idUsuario]
        );
        if (!actual[0]) throw error('Producto no encontrado o no pertenece al comerciante', 404);

        const producto = prepararActualizacion(actual[0], body);
        const literal = await embeddings.embeddingDeActualizacion(TABLA, actual[0], producto);
        const filas = await db.ejecutar(
            `UPDATE "${TABLA}"
             SET "Nombre_Tienda" = $1,
                 "Nombre_Producto" = $2,
                 "Categoria" = $3,
                 "Precio_Producto_(BS)" = $4,
                 "Stock" = $5,
                 "Disponible" = $6,
                 "Latitud" = $7,
                 "Longitud" = $8,
                 "embedding" = $9::vector
             WHERE "${CAMPO_ID}" = $10 AND "id_usuario" = $11
             RETURNING ${CAMPOS_SQL}`,
            [
                producto.Nombre_Tienda,
                producto.Nombre_Producto,
                producto.Categoria,
                producto['Precio_Producto_(BS)'],
                producto.Stock,
                producto.Disponible,
                producto.Latitud,
                producto.Longitud,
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
            throw error('Producto no encontrado o no pertenece al comerciante', 404);
        }
    }

    return { disponibles, tiendas, tiendasMapa, porTienda, propios, agregar, unoPropio, actualizar, eliminar };
}

function prepararNuevo(body: ProductoEntrada): Record<string, any> {
    const nombreTienda = textoObligatorio(body.Nombre_Tienda, 'Nombre_Tienda', 100);
    const nombreProducto = textoObligatorio(body.Nombre_Producto, 'Nombre_Producto', 150);
    const precio = numeroNoNegativo(body['Precio_Producto_(BS)'], 'Precio_Producto_(BS)');
    const stock = stockValido(body.Stock ?? 0);
    const latitud = coordenada(body.Latitud, 'Latitud', -90, 90);
    const longitud = coordenada(body.Longitud, 'Longitud', -180, 180);
    if ((latitud === null) !== (longitud === null)) {
        throw error('Latitud y Longitud deben enviarse juntas', 400);
    }
    return {
        Nombre_Tienda: nombreTienda,
        Nombre_Producto: nombreProducto,
        Categoria: categoriaValida(body.Categoria),
        'Precio_Producto_(BS)': precio,
        Stock: stock,
        Disponible: disponible(body.Disponible, stock),
        Latitud: latitud,
        Longitud: longitud,
    };
}

function prepararActualizacion(actual: any, body: ProductoEntrada): Record<string, any> {
    return prepararNuevo({
        Nombre_Tienda: body.Nombre_Tienda ?? actual.Nombre_Tienda,
        Nombre_Producto: body.Nombre_Producto ?? actual.Nombre_Producto,
        Categoria: body.Categoria ?? actual.Categoria,
        'Precio_Producto_(BS)': body['Precio_Producto_(BS)'] ?? actual['Precio_Producto_(BS)'],
        Stock: body.Stock ?? actual.Stock,
        Disponible: body.Disponible ?? actual.Disponible,
        Latitud: body.Latitud !== undefined ? body.Latitud : actual.Latitud,
        Longitud: body.Longitud !== undefined ? body.Longitud : actual.Longitud,
    });
}
