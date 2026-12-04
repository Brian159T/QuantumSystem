import { Router, Request, Response, NextFunction } from 'express';
import respuesta from '../../red/respuestas';
import controlador from './index';
import auth from '../../auth';

const router = Router();

router.get('/tiendas/mapa', tiendasMapa);
router.get('/tiendas', tiendas);
router.get('/tienda/:nombre', productosPorTienda);
router.get('/', disponibles);
router.get('/mis-productos', auth.autenticar, auth.soloComerciante, propios);
router.post('/', auth.autenticar, auth.soloComerciante, agregar);
router.put('/:id', auth.autenticar, auth.soloComerciante, actualizar);
router.delete('/:id', auth.autenticar, auth.soloComerciante, eliminar);

async function disponibles(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        respuesta.success(req, res, await controlador.disponibles(), 200);
    } catch (err) {
        next(err);
    }
}

async function tiendas(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        respuesta.success(req, res, await controlador.tiendas(), 200);
    } catch (err) {
        next(err);
    }
}

async function tiendasMapa(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        respuesta.success(req, res, await controlador.tiendasMapa(), 200);
    } catch (err) {
        next(err);
    }
}

async function productosPorTienda(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        respuesta.success(req, res, await controlador.porTienda(req.params.nombre), 200);
    } catch (err) {
        next(err);
    }
}

async function propios(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const idUsuario = Number(auth.usuarioActual(req)?.id_usuario);
        respuesta.success(req, res, await controlador.propios(idUsuario), 200);
    } catch (err) {
        next(err);
    }
}

async function agregar(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const idUsuario = Number(auth.usuarioActual(req)?.id_usuario);
        const producto = await controlador.agregar(idUsuario, req.body);
        respuesta.success(req, res, producto, 201);
    } catch (err) {
        next(err);
    }
}

async function actualizar(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const idUsuario = Number(auth.usuarioActual(req)?.id_usuario);
        const producto = await controlador.actualizar(Number(req.params.id), idUsuario, req.body);
        respuesta.success(req, res, producto, 200);
    } catch (err) {
        next(err);
    }
}

async function eliminar(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const idUsuario = Number(auth.usuarioActual(req)?.id_usuario);
        await controlador.eliminar(Number(req.params.id), idUsuario);
        respuesta.success(req, res, 'Producto eliminado satisfactoriamente', 200);
    } catch (err) {
        next(err);
    }
}

export default router;
