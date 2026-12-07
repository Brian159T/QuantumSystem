import { NextFunction, Request, Response, Router } from 'express';
import respuesta from '../../red/respuestas';
import controlador from './index';

const router = Router();

router.get('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const datos = await controlador.ruta(
            { latitud: req.query.origenLatitud, longitud: req.query.origenLongitud },
            { latitud: req.query.destinoLatitud, longitud: req.query.destinoLongitud },
        );
        respuesta.success(req, res, datos, 200);
    } catch (err) {
        next(err);
    }
});

export default router;

