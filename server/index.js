const express = require('express');
const cors = require('cors');
const {pool, sepomexpool} = require('./db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer')
const path = require('path')
const verifyToken = require('./middleware/auth')
const fs = require('fs');

const app = express();

app.use(cors());
app.use(express.json());

const BASE_UPLOADS = path.join(
    'C:',
    'ServidorTm',
    'Uploads',
    'Unidades'
);

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        
        try {

            const claveUnidad = req.body.clave_unidad;

            if (!claveUnidad) {
                return cb(new Error('Clave de unidad requerida'));
            }

            const unidadPath = path.join(
                BASE_UPLOADS,
                claveUnidad
            );

            if (!fs.existsSync(unidadPath)) {
                fs.mkdirSync(unidadPath, { recursive: true});
            }

            cb(null, unidadPath);

        } catch (error) {
            cb(error);
        }        
    },

    filename: (req, file, cb) => {

        const extension = path.extname(file.originalname);

        let nombreArchivo = '';

        switch (file.fieldname) {

            case 'frente':
                nombreArchivo = `frente${extension}`;
                break;

            case 'trasera':
                nombreArchivo = `trasera${extension}`;
                break;
            
            case 'lateralDerecho':
                nombreArchivo = `lateral_derecho${extension}`;
                break;
            
            case 'lateralIzquierdo':
                nombreArchivo = `lateral_izquierdo${extension}`;
                break;
            
            default:
                nombreArchivo = Date.now() + extension;
        }
         cb(null, nombreArchivo);   
    }
});

const upload = multer({
    storage
});


const BASE_UPLOADS_PERSONAL =    path.join(
    'C:',
    'ServidorTm',
    'Uploads',
    'Personal'
);

const storage_personal = multer.diskStorage({
    destination: (req, file, cb) => {

        console.log('BODY EN MULTER:', req.body);
        console.log('CLAVE:', req.body.clave_operativa);

        const clave = req.body.clave_operativa || 'SIN_CLAVE';

        const carpetaPersonal = path.join(
            BASE_UPLOADS_PERSONAL,
            clave
        );

        if (!fs.existsSync(carpetaPersonal)) {
            fs.mkdirSync(carpetaPersonal, { recursive: true});
        }

        cb(null, carpetaPersonal);
    },

    filename: (req, file, cb) => {

        const extension = path.extname(file.originalname);

        cb(null, `perfil${extension}`);
    }
});

const uploadPersonal = multer({
    storage: storage_personal
});




app.use('/uploads', express.static(path.join('C:', 'ServidorTm', 'Uploads')));

//Obtener Estados
app.get('/api/estados', async (req, res) =>{
    try{
        const result =await sepomexpool.query(
            `
            SELECT id, nombre 
            FROM estado
            ORDER BY nombre ASC
            `
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener estados:', error);
        res.status(500).json({ error: 'Error al obtener estados'});
    }
});

//Obtener municipios por estado
app.get('/api/municipios/:estadoId', async (req, res) =>{
    const { estadoId } = req.params;

    try {
        const result = await sepomexpool.query(
            `SELECT id, nombre 
             FROM municipio WHERE estado_id = $1
             ORDER BY nombre ASC`,
             [estadoId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener municipios:', error);
        res.status(500).json({ error: 'Error al obtener municipios'});
    }
});

//Datos Cp
app.get('/api/direccion/:cp', async (req, res) =>{
    const { cp } = req.params;

    try {
        const result = await sepomexpool.query(
            `SELECT DISTINCT
                cp.nombre as codigo_postal,
                cp.estado_id,
                cp.municipio_id,
                cp.ciudad_id,
                e.nombre as estado_nombre,
                m.nombre as municpio_nombre
            FROM codigo_postal cp
            LEFT JOIN estado e ON cp.estado_id = e.id
            LEFT JOIN municipio m ON cp.municipio_id = m.id
            WHERE cp.nombre = $1
            LIMIT 1`,
            [cp]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Codigo psotal no encontrado'});
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al obtener direccion:', error);
        res.status(500).json({ error: 'Error al obtener direccion' });
    }
});

//Obtener colonias por CP y municipio
app.get('/api/colonias/:cp/:municipioId', async (req, res) =>{
    const { cp, municipioId} = req.params;
    try{
        const result = await sepomexpool.query(
            `SELECT 
                c.id,
                c.nombre as colonia,
                at.nombre as tipo
            FROM colonia c
            JOIN codigo_postal cp ON c.codigo_postal_id = cp.id
            LEFT JOIN asentamiento_tipo at ON c.asentamiento_tipo_id = at.id
            WHERE cp.nombre = $1
                AND c.municipio_id = $2
            ORDER BY c.nombre ASC`,
            [cp, municipioId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener colonias:', error);
        res.status(500).json({ error: 'Error al obtener colonias' });
    }
});



//LOGIN
app.post('/api/login', async (req, res) =>{

    try{
        const { usuario, password } = req.body;

        const result = await pool.query(
            `
            SELECT * 
            FROM usuarios 
            WHERE usuario = $1
            `,
            [usuario]
        );

        if (result.rows.length === 0) {

            res.status(401).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        const user = result.rows[0];

        const passwordCorrecto = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordCorrecto) {

            return res.status(401).json({
                success: false,
                message: 'Contraseña incorrecta'
            });
        }

        await pool.query(`
            UPDATE usuarios
            SET ultimo_acceso = NOW()
            WHERE id = $1`,
            [user.id]
        );

        const token = jwt.sign(
            {
                id: user.id,
                usuario: user.usuario,
                rol: user.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '8h'
            }
        );

        res.json({
            success: true,
            token,
            user
        });

    }catch (error){
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

app.get('/api/dashboard-data', verifyToken, (req, res) =>{

    res.json({
        success: true,
        message: 'Acceso autorizado',
        user: req.user
    });
});

app.get('/api/dashboard/unidades-servicio', async (req, res) => {
    
    try {

        const result = await pool.query(`
            SELECT COUNT(*) AS total 
            FROM ops_asignaciones
            WHERE estatus_asignacion IN ('EN_SERVICIO')  
        `);

        res.json({
            success: true,
            total: result.rows[0].total
        });
    } catch (error) {
        console.error(error);

        res.status(500),json({
            success: false,
            message: 'Error obteniendo unidades'
        });
    }
});


//Obtener usuario
app.get('/api/usuarios', async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT
                u.id,
                u.nombre,
                u.usuario,
                u.rol,
                cp.clave_operativa,
                u.ultimo_acceso,
                CASE 
                    WHEN u.activo = true THEN 'Activo'
                    ELSE 'Inactivo'
                END AS estatus_usuario
            FROM usuarios u
            LEFT JOIN catalogo_personal cp
                ON cp.nombre_usuario = u.usuario
            ORDER BY id ASC    
        `);

        res.json({
            success: true,
            usuarios: result.rows
        });
    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error obteniendo usuarios'
        });
    }
});

//Cambiar estado usuario
app.put('/api/usuarios/:id/estado', async (req, res) => {

    try {

        const { id } = req.params;
        const { estado: activo} = req.body;

        const result = await pool.query(`
            UPDATE usuarios
            SET activo = $1
            WHERE id = $2
            RETURNING *    
        `, [activo, id]);

        res.json({
            success: true,
            usuario: result.rows[0]
        });
    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error actualizando usuario'
        });
    }
});

//Crear Usuario
app.post('/api/usuarios',
    uploadPersonal.single('foto'), 
    async (req, res) =>{

    const client = await pool.connect();

    try {

        const {
            nombre,
            usuario,
            password,
            rol_sistema,
            creado_por_nombre,
            creado_por_id,
            telefono,
            correo_personal,
            contacto_emergencia,
            clave_operativa,
            roles_asociados,
            direccion,
        } = req.body;


        const foto = req.file
            ? path.posix.join('uploads', 'personal', clave_operativa, req.file.filename)
            : null;

        const usuarioExistente = await client.query(
            `
            SELECT id
            FROM usuarios
            WHERE usuario = $1
            `,
            [usuario]
        );

        if (usuarioExistente.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'El usuario ya existe'
            });
        }

        await client.query('BEGIN');

        const passwordHash = await bcrypt.hash(password, 10);

        await client.query(
            `
            INSERT INTO usuarios (
                nombre,
                usuario,
                password,
                rol,
                activo,
                creado_por
            )
            VALUES ($1, $2, $3, $4, true, $5)`,
            [
                nombre,
                usuario,
                passwordHash,
                rol_sistema,
                creado_por_id
            ]
        );

        await client.query(
            `
            INSERT INTO catalogo_personal (
                nombre_completo,
                nombre_usuario,
                roles_asociados,
                clave_operativa,
                correo_personal,
                contacto_emergencia,
                direccion,
                telefono,
                foto_perfil,
                activo,
                created_by_id,
                created_by_nombre
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9,
                    true, $10, $11)`,
            [
                nombre,
                usuario,
                roles_asociados,
                clave_operativa,
                correo_personal,
                contacto_emergencia,
                direccion,
                telefono,
                foto,
                creado_por_id,
                creado_por_nombre
            ]
        );

        await client.query('COMMIT');

        res.status(201).json({
            success: true,
            message: 'Usuario creado correctamente'
        });

    } catch (error) {

        await client.query('ROLLBACK');

        console.error('ERROR COMPLETO:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });

    } finally {
        client.release();
    }
});


//Editar Usuario
app.put('/api/usuarios/:id', async (req, res) =>{

    const client = await pool.connect();

    try {

        const { id } = req.params;

        const {
            nombre,
            usuario,
            rol,
            clave_operativa
        } = req.body;

        await client.query('BEGIN');

        const usuarioActual = await client.query(
            `
            SELECT usuario
            FROM usuarios
            WHERE id = $1`,
            [id]
        );

        if (usuarioActual.rows.length === 0) {

            await client.query('ROLLBACK');

            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        

        const usuarioAnteriro = usuarioActual.rows[0].usuario;


        const result = await pool.query(
            `
            UPDATE usuarios
            SET
                nombre = $1,
                usuario = $2,
                rol = $3
            WHERE id = $4
            RETURNING *
            `,
            [ 
                nombre,
                usuario,
                rol,
                id
            ]
        );

        await client.query(
            `
            UPDATE catalogo_personal
            SET 
                nombre_usuario = $1,
                clave_operativa = $2
            WHERE nombre_usuario = $3`,
            [
                usuario,
                clave_operativa,
                usuarioAnteriro
            ]
        );

        await client.query('COMMIT');

        res.json({
            success: true,
            usuario: result.rows[0]
        });
    } catch (error) {

        await client.query('ROLLBACK');

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error actualizando usuario'
        });

    } finally {

        client.release();
    }
});

//Cambiar Contraseña
app.put('/api/usuarios/:id/password', async (req, res) => {

    try {

        const { id } = req.params;
        const { password } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'La contraseña debe tener minimo 6 caracteres'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        await pool.query(
            `
            UPDATE usuarios
            SET password = $1
            WHERE id = $2
            `,
            [passwordHash, id]
        );

        res.json({
            success: true,
            message: 'Contraseña actualizada'
        });
    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

//Obtener unidades
app.get('/api/unidades', async(req, res) => {

    try {
        
        const result = await pool.query(`
            SELECT
                id_unidad,
                clave_unidad,
                placa,
                tipo_unidad,
                marca,
                modelo,
                numero_serie,
                verificacion,
                tarjeta_circulacion,
                observaciones,
                aseguradora,
                poliza,
                vigencia_poliza,
                numero_aseguradora,
                activo,
                foto_frente,
                foto_trasera,
                foto_derecha,
                foto_izquierda,
                CASE 
                    WHEN activo = true THEN 'Activo'
                    ELSE 'Inactivo'
                END AS estatus
                FROM catalogo_unidades
                ORDER BY id_unidad ASC
            `);

            res.json({
                success: true,
                unidades: result.rows
            });
    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error obteniendo unidades'
        })
    }
});


//Cambiar estado unidad
app.put('/api/unidades/:id/estado', async (req, res) => {

    try {

        const { id } = req.params;
        const { estado: activo} = req.body;

        const result = await pool.query(`
            UPDATE catalogo_unidades
            SET activo = $1
            WHERE id_unidad = $2
            RETURNING *    
        `, [activo, id]);

        res.json({
            success: true,
            unidades: result.rows[0]
        });
    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error actualizando unidad'
        });
    }
});


//Crear unidad
app.post(
    '/api/unidades',
    upload.fields([
        { name: 'frente', maxCount: 1 },
        { name: 'trasera', maxCount: 1 },
        { name: 'lateralDerecho', maxCount: 1 },
        { name: 'lateralIzquierdo', maxCount: 1 }
    ]),
    async (req, res) => {

        try {

            const {
                clave_unidad,
                placa,
                tipo_unidad,
                marca,
                modelo,
                numero_serie,
                verificacion,
                tarjeta_circulacion,
                observaciones,
                aseguradora,
                poliza,
                vigencia_poliza,
                telefono_aseguradora,
                created_by_id,
                created_by_nombre
            } = req.body;

            const frente = req.files?.frente?.[0]
                ? path.posix.join('uploads', 'unidades', clave_unidad, req.files.frente[0].filename) 
                : null;

            const trasera = req.files?.trasera?.[0]
                ? path.posix.join('uploads', 'unidades', clave_unidad, req.files.trasera[0].filename) 
                : null;

            const lateralDerecho = req.files?.lateralDerecho?.[0]
                ? path.posix.join('uploads', 'unidades', clave_unidad, req.files.lateralDerecho[0].filename) 
                : null;

            const lateralIzquierdo = req.files?.lateralIzquierdo?.[0]
                ? path.posix.join('uploads', 'unidades', clave_unidad, req.files.lateralIzquierdo[0].filename) 
                : null;

            await pool.query(
                `
                INSERT INTO catalogo_unidades (
                    clave_unidad,
                    placa,
                    tipo_unidad,
                    marca,
                    modelo,
                    numero_serie,
                    verificacion,
                    tarjeta_circulacion,
                    observaciones,
                    aseguradora,
                    poliza,
                    vigencia_poliza,
                    numero_aseguradora,
                    foto_frente,
                    foto_trasera,
                    foto_derecha,
                    foto_izquierda,
                    activo,
                    created_by_id,
                    created_by_nombre
                )
                VALUES (
                    $1,$2,$3,$4,$5,$6,$7,$8,$9,
                    $10,$11,$12,$13,$14,$15,$16,$17,true,$18,$19
                )
                `,
                [
                    clave_unidad,
                    placa,
                    tipo_unidad,
                    marca,
                    modelo,
                    numero_serie,
                    verificacion,
                    tarjeta_circulacion,
                    observaciones,
                    aseguradora,
                    poliza,
                    vigencia_poliza,
                    telefono_aseguradora,
                    frente,
                    trasera,
                    lateralDerecho,
                    lateralIzquierdo,
                    created_by_id,
                    created_by_nombre

                ]
            );

            res.json({
                success: true,
                message: 'Unidad creada'
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: 'Error creando unidad'
            });
        }
    }
);

//Editar Unidad
app.put('/api/unidades/:id', 
    
    upload.fields([
        { name: 'frente', maxCount: 1 },
        { name: 'trasera', maxCount: 1 },
        { name: 'lateralDerecho', maxCount: 1 },
        { name: 'lateralIzquierdo', maxCount: 1 }
    ]),
    
    async (req, res) =>{

    try {

        console.log(req.files);
        console.log(req.body);
        console.log("vigencia_poliza RAW:", req.body.vigencia_poliza);

        const { id } = req.params;

        const {
            clave_unidad,
            placa,
            tipo_unidad,
            marca,
            modelo,
            numero_serie,
            verificacion,
            tarjeta_circulacion,
            observaciones,
            aseguradora,
            poliza,
            vigencia_poliza,
            numero_aseguradora,
            update_by_id,
            update_by_nombre
        } = req.body;

        const frente = req.files?.frente?.[0]
            ? path.posix.join('uploads', 'unidades', clave_unidad, req.files.frente[0].filename) 
            : null;

        const trasera = req.files?.trasera?.[0]
            ? path.posix.join('uploads', 'unidades', clave_unidad, req.files.trasera[0].filename) 
            : null;

        const lateralDerecho = req.files?.lateralDerecho?.[0]
            ? path.posix.join('uploads', 'unidades', clave_unidad, req.files.lateralDerecho[0].filename) 
            : null;

        const lateralIzquierdo = req.files?.lateralIzquierdo?.[0]
            ? path.posix.join('uploads', 'unidades', clave_unidad, req.files.lateralIzquierdo[0].filename) 
            : null;

        const result = await pool.query(
            `
            UPDATE catalogo_unidades
            SET
                clave_unidad = $1,
                placa = $2,
                tipo_unidad = $3,
                marca = $4,
                modelo = $5,
                numero_serie = $6,
                verificacion = $7,
                tarjeta_circulacion = $8,
                observaciones = $9,
                aseguradora = $10,
                poliza = $11,
                vigencia_poliza = $12,
                numero_aseguradora = $13,

                foto_frente = COALESCE($14, foto_frente),
                foto_trasera = COALESCE($15, foto_trasera),
                foto_derecha = COALESCE($16, foto_derecha),
                foto_izquierda = COALESCE($17, foto_izquierda),

                updated_by_id = $18,
                updated_by_nombre = $19

            WHERE id_unidad = $20

            RETURNING *
            `,
            [ 
                clave_unidad,
                placa,
                tipo_unidad,
                marca,
                modelo,
                numero_serie,
                verificacion,
                tarjeta_circulacion,
                observaciones,
                aseguradora,
                poliza,
                vigencia_poliza,
                numero_aseguradora,
                frente,
                trasera,
                lateralDerecho,
                lateralIzquierdo,
                update_by_id,
                update_by_nombre,
                id
            ]
        );

        res.json({
            success: true,
            unidad: result.rows[0]
        });
    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error actualizando unidad'
        });
    }
});

//Obtener personal (vista)
app.get('/api/personal', async (req, res) =>{

    try {

        const result = await pool.query(`
            SELECT 
                id_personal,
                nombre_completo,
                roles_asociados,
                clave_operativa,
                nombre_usuario,
                foto_perfil,
                activo,
                CASE 
                    WHEN activo = true THEN 'Activo'
                    ELSE 'Inactivo'
                END AS estatus
                FROM catalogo_personal
                ORDER BY id_personal ASC
        `);

        res.json({
            success: true,
            personal: result.rows
        });
        
    }   catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: 'Error obteniendo personal'
            });
    }
});

//Cambiar estado personal
app.put('/api/personal/:id/estado', async (req, res) => {

    try {

        const { id } = req.params;
        const { estado: activo} = req.body;

        const result = await pool.query(`
            UPDATE catalogo_personal
            SET activo = $1
            WHERE id_personal = $2
            RETURNING *    
        `, [activo, id]);

        res.json({
            success: true,
            personal: result.rows[0]
        });
    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error actualizando personal'
        });
    }
});

//Crear personal
app.post(
    '/api/personal',
    uploadPersonal.single('foto'),
    async (req, res) => {

        try {

            const {
                nombre_completo,
                telefono,
                correo_personal,
                clave_operativa,
                contacto_emergencia,
                licencia_manejo,
                tipo_licencia,
                licencia_vigencia,
                cursos_certificados,
                cursos_vigencia,
                roles_asociados,
                cedula_profecional,
                base_asignada,
                direccion,
                created_by_id,
                created_by_nombre
            } = req.body;

            const foto = req.file
                ? path.posix.join('uploads', 'personal', clave_operativa, req.file.filename)
                : null;

            await pool.query(`
                INSERT INTO catalogo_personal (
                    nombre_completo,
                    telefono,
                    correo_personal,
                    clave_operativa,
                    contacto_emergencia,
                    licencia_manejo,
                    tipo_licencia,
                    licencia_vigencia,
                    cursos_certificados,
                    cursos_vigencia,
                    foto_perfil,
                    roles_asociados,
                    cedula_profesional,
                    base_asignada,
                    activo,
                    direccion,
                    created_by_id,
                    created_by_nombre
                )
                VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,
                $10,$11,$12,$13,$14,true,$15,$16,$17)
                
                `,[
                    nombre_completo,
                    telefono,
                    correo_personal,
                    clave_operativa,
                    contacto_emergencia,
                    licencia_manejo,
                    tipo_licencia,
                    licencia_vigencia,
                    cursos_certificados,
                    cursos_vigencia,
                    foto,
                    roles_asociados,
                    cedula_profecional,
                    base_asignada,
                    direccion,
                    created_by_id,
                    created_by_nombre
                ]);
                
                res.json({
                    success: true
                });
        } catch (error) {
            
            console.error(error);

            res.status(500).json({
                success: false
            });
        }
    }
);

// Endpoint de diagnóstico
app.get('/api/diagnostico-sepomex', async (req, res) => {
    try {
        // Probar conexión
        const testQuery = await sepomexpool.query('SELECT NOW() as tiempo');
        
        // Contar registros
        const estadosCount = await sepomexpool.query('SELECT COUNT(*) as total FROM estado');
        const municipiosCount = await sepomexpool.query('SELECT COUNT(*) as total FROM municipio');
        const cpCount = await sepomexpool.query('SELECT COUNT(*) as total FROM codigo_postal');
        const coloniasCount = await sepomexpool.query('SELECT COUNT(*) as total FROM colonia');
        
        res.json({
            conexion: 'OK',
            tiempo_servidor: testQuery.rows[0].tiempo,
            registros: {
                estados: estadosCount.rows[0].total,
                municipios: municipiosCount.rows[0].total,
                codigos_postales: cpCount.rows[0].total,
                colonias: coloniasCount.rows[0].total
            }
        });
    } catch (error) {
        res.status(500).json({
            error: error.message,
            stack: error.stack
        });
    }
});

//obtener detalles de personal editar
app.get('/api/personal/:id', async (req, res) =>{

    try {
        const { id } = req.params;

        const result = await pool.query(`
            SELECT *,
                CASE 
                    WHEN activo = true THEN 'Activo'
                    ELSE 'Inactivo'
                END AS estatus
            FROM catalogo_personal
            WHERE id_personal = $1
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No se encontro el registro de personal solicitado'
            });
        }

        res.json({
            success: true,
            personal: result.rows[0]
        });

    } catch (error) {
        console.error("Error al obtener los detalles del personal:", error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener informacion'
        })
    }
});





app.listen(3001, '0.0.0.0', () =>{
    console.log('Servidor en puerto 3001');
});
