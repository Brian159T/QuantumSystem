import { Router, Request, Response, NextFunction } from 'express';
import respuesta from '../../red/respuestas';
import auth from '../../auth';
import controlador from './index';

const router = Router();

router.get('/', disponibles);
router.use(auth.autenticar, auth.soloAuxiliarVial);
router.get('/mis-asistencias', propios);
router.post('/', agregar);
router.put('/:id', actualizar);
router.delete('/:id', eliminar);

async function propios(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const idUsuario = Number(auth.usuarioActual(req)?.id_usuario);
        respuesta.success(req, res, await controlador.propios(idUsuario), 200);
    } catch (err) {
        next(err);
    }
}

async function disponibles(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        respuesta.success(req, res, await controlador.disponibles(), 200);
    } catch (err) {
        next(err);
    }
}

async function agregar(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const idUsuario = Number(auth.usuarioActual(req)?.id_usuario);
        respuesta.success(req, res, await controlador.agregar(idUsuario, req.body), 201);
    } catch (err) {
        next(err);
    }
}

async function actualizar(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const idUsuario = Number(auth.usuarioActual(req)?.id_usuario);
        respuesta.success(
            req,
            res,
            await controlador.actualizar(Number(req.params.id), idUsuario, req.body),
            200
        );
    } catch (err) {
        next(err);
    }
}

async function eliminar(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const idUsuario = Number(auth.usuarioActual(req)?.id_usuario);
        await controlador.eliminar(Number(req.params.id), idUsuario);
        respuesta.success(req, res, 'Servicio de asistencia eliminado satisfactoriamente', 200);
    } catch (err) {
        next(err);
    }
}

export default router;
