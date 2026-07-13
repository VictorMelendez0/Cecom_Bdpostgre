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

//Obtener colonias por municipio
app.get('/api/colonias/:municipioId', async (req, res) =>{
    const { municipioId } = req.params;
    try{
        const result = await sepomexpool.query(
            `
            SELECT 
                c.id,
                c.nombre as colonia,
                at.nombre as tipo
            FROM colonia c
            JOIN municipio m ON c.municipio_id = m.id
            LEFT JOIN asentamiento_tipo at ON c.asentamiento_tipo_id  = at.id
            WHERE c.municipio_id = $1
            ORDER BY c.nombre ASC`,
            [municipioId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener colonias: ', error);
        res.status(500).json({ error: 'Error al obtener colonias'})
    } 
});

//LOGIN
app.post('/api/login', async (req, res) =>{

    try{
        const { usuario, password } = req.body;

        const result = await pool.query(
            `
            SELECT 
                u.*, 
                r. nombre AS nombre_rol
            FROM usuarios u
            LEFT JOIN rol_sistema r
                ON u.id_rolsistema = r.id_rolsistema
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
            user.password_hash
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
            WHERE id_usuario = $1`,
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

/*
//otener cantidad de unidades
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
*/

//obtener lista rol_sistema
app.get('/api/rol_sistema', async (req, res) => {

    try {
        const result = await pool.query(`
            SELECT
                id_rolsistema,
                nombre
            FROM rol_sistema
            ORDER BY nombre ASC
        `);
        
        res.json({
            success: true,
            roles_sistema: result.rows
        }); 
    } catch (error) {
        console.error('ERROR CONSULTA ROLES_SISTEMA', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

//obtener lista roles_op
app.get('/api/roles_op', async (req, res) => {

    try {
        const result =await pool.query(`
            SELECT 
                id_rol,
                nombre
            FROM roles_op
            WHERE activo = true
            ORDER BY nombre ASC
        `);
        
        res.json({
            success: true,
            roles_op: result.rows
        });

    } catch (error) {

        console.error('ERROR CONSULTA ROLES_OPERATIVOS', error);

        res.statu

    } ;
});

//Obtener usuario
app.get('/api/usuarios', async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT
                u.id_usuario,
                u.nombre,
                u.usuario,
                u.id_rolsistema,
                p.clave_operativa,
                u.ultimo_acceso,
                r.nombre AS rol_nombre,
                CASE 
                    WHEN u.activo = true THEN 'Activo'
                    ELSE 'Inactivo'
                END AS estatus_usuario
            FROM usuarios u
            LEFT JOIN rol_sistema r
                ON r.id_rolsistema = u.id_rolsistema
            LEFT JOIN personal p
                ON p.id_personal = u.id_personal
            ORDER BY id_usuario ASC    
        `);

        res.json({
            success: true,
            usuarios: result.rows
        });
    } catch (error) {

       console.error('ERROR CONSULTA DE USUARIOS:', error);

        res.status(500).json({
            success: false,
            message: error.message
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
            WHERE id_usuario = $2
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
            telefono,
            correo_personal,
            contacto_emergencia,
            clave_operativa,
            roles_asociados,
            direccion,
        } = req.body;

        const rolesArray = roles_asociados
            ? JSON.parse(roles_asociados).map(Number)
            : [];

        const foto = req.file
            ? path.posix.join('uploads', 'personal', clave_operativa, req.file.filename)
            : null;

        const usuarioExistente = await client.query(
            `
            SELECT id_usuario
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

        const personalResult = await client.query(
            `
            INSERT INTO personal (
                nombre,
                clave_operativa,
                correo,
                telefono,
                contacto_emergencia,
                direccion,
                foto,
                activo
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, true)
            RETURNING id_personal
            `,
            [
                nombre,
                clave_operativa,
                correo_personal,
                telefono,
                contacto_emergencia,
                direccion,
                foto
            ]
        );

        const id_personal = personalResult.rows[0].id_personal;

        for (const id_rol of rolesArray) {
            await client.query(
                `
                INSERT INTO personal_roles ( 
                    id_personal,
                    id_rol
                )
                VALUES ($1, $2)
                `,
                [id_personal, id_rol]
            );
        }

        await client.query(
            `
            INSERT INTO usuarios (
                id_personal,
                nombre,
                usuario,
                password_hash,
                id_rolsistema,
                activo
            )
            VALUES ($1, $2, $3, $4, $5, true)
            `,
            [
                id_personal,
                nombre,
                usuario,
                passwordHash,
                rol_sistema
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
            rol_sistema,
            clave_operativa
        } = req.body;

        await client.query('BEGIN');

        const usuarioResult = await client.query(
            `
            SELECT id_personal
            FROM usuarios
            WHERE id_usuario = $1`,
            [id]
        );

        if (usuarioResult.rows.length === 0) {

            await client.query('ROLLBACK');

            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        

        const id_personal = usuarioResult.rows[0].id_personal;


        const result = await pool.query(
            `
            UPDATE usuarios
            SET
                nombre = $1,
                usuario = $2,
                id_rolsistema = $3
            WHERE id_usuario = $4
            `,
            [ 
                nombre,
                usuario,
                rol_sistema,
                id
            ]
        );

        await client.query(
            `
            UPDATE personal
            SET 
                nombre = $1,
                clave_operativa = $2
            WHERE id_personal = $3`,
            [
                nombre,
                clave_operativa,
                id_personal
            ]
        );

        await client.query('COMMIT');

        res.json({
            success: true,
            message: 'Usuario actualizado correctamente'
        });
    } catch (error) {

        await client.query('ROLLBACK');

        console.error('ERROR AL ACTUALIZAR USUARIO: ', error);

        res.status(500).json({
            success: false,
            message: error.message
        });

    } finally {

        client.release();
    }
});



//Cambiar Contraseña
app.put('/api/usuarios/:id/password', async (req, res) => {

    try {

        const idUsuario = Number(req.params.id);
        const { password } = req.body;

        if (!Number.isInteger(idUsuario)) {
            return res.status(400).json({
                success: false,
                message: 'ID de usuario invalido'
            });
        }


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
            SET password_hash = $1
            WHERE id_usuario = $2
            `,
            [passwordHash, idUsuario]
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
                u.id_unidad,
                u.clave_unidad,
                u.placas,
                u.tipo_unidad,
                u.marca,
                u.modelo,
                d.foto_frente,           
                u.activo,               
                CASE 
                    WHEN u.activo = true THEN 'Activo'
                    ELSE 'Inactivo'
                END AS estatus
                FROM unidades u
                LEFT JOIN documentos_unidad d
                    ON u.id_unidad = d.id_unidad
                ORDER BY u.id_unidad ASC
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
            UPDATE unidades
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

        const client = await pool.connect();

        try {

            await client.query('BEGIN');

            const {
                clave_unidad,
                placa,
                tipo_unidad,
                marca,
                modelo,
                numero_serie,
                verificacion,
                tarjeta_circulacion,
                poliza,
                vigencia_poliza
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

            const unidadResult = await client.query(
                `
                INSERT INTO unidades (
                    clave_unidad,
                    placas,
                    tipo_unidad,
                    marca,
                    modelo,
                    numero_serie,
                    activo
                )
                VALUES ($1,$2,$3,$4,$5,$6,true)
                RETURNING id_unidad
                `,
                [
                    clave_unidad,
                    placa,
                    tipo_unidad,
                    marca,
                    modelo,
                    numero_serie
                ]
            );

            const id_unidad = unidadResult.rows[0].id_unidad;

            await client.query(
                `
                 INSERT INTO documentos_unidad(
                    id_unidad,
                    poliza,
                    vigencia_seguro,
                    foto_frente,
                    foto_trasera,
                    foto_derecha,
                    foto_izquierda,
                    tarjeta_circulacion,
                    verificacion
                )
                VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
                `,
                [
                    id_unidad,
                    poliza,
                    vigencia_poliza || null,
                    frente,
                    trasera,
                    lateralDerecho,
                    lateralIzquierdo,
                    tarjeta_circulacion,
                    verificacion
                ]
            );

            await client.query('COMMIT');

            res.json({
                success: true,
                message: 'Unidad creada'
            });

        } catch (error) {

            await client.query('ROLLBACK');

            console.error(error);

            res.status(500).json({
                success: false,
                message: 'Error creando unidad'
            });
        } finally {
            client.release();
        }
    }
);

//Pedir datos de unidad por id
app.get('/api/unidades/:id', async(req, res) =>{

    try{

        const { id } = req.params;

        const result = await pool.query(
            `
            SELECT 
                u.*,
                d.* 
                FROM unidades u
                LEFT JOIN documentos_unidad d
                    ON u.id_unidad = d.id_unidad 
                WHERE u.id_unidad = $1
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Unidad no encontrada'
            });
        }
        res.json({
            success: true,
            unidad: result.rows[0]
        });       

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error obteniendo unidades'
        })
    }
});

//Editar Unidad
app.put('/api/unidades/:id', 
    
    upload.fields([
        { name: 'frente', maxCount: 1 },
        { name: 'trasera', maxCount: 1 },
        { name: 'lateralDerecho', maxCount: 1 },
        { name: 'lateralIzquierdo', maxCount: 1 }
    ]),
    
    async (req, res) =>{

        const client = await pool.connect();

    try {

        await client.query('BEGIN');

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
            poliza,
            vigencia_poliza
        } = req.body;

        const vigenciaSeguro =
            vigencia_poliza && vigencia_poliza.trim() !== ''
                ? vigencia_poliza
                : null;
        
        const verificacionBool = 
            verificacion === true || verificacion === 'true';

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

        const result = await client.query(
            `
            UPDATE unidades
            SET
                clave_unidad = $1,
                placas = $2,
                tipo_unidad = $3,
                marca = $4,
                modelo = $5,
                numero_serie = $6

            WHERE id_unidad = $7
            RETURNING *
            `,
            [ 
                clave_unidad,
                placa,
                tipo_unidad,
                marca,
                modelo,
                numero_serie,
                id
            ]
        );

        await client.query(

            `
            UPDATE documentos_unidad
            SET 
                poliza = $1,
                vigencia_seguro = $2,
                verificacion = $3,
                tarjeta_circulacion = $4,

                foto_frente = COALESCE($5, foto_frente),
                foto_trasera = COALESCE($6, foto_trasera),
                foto_derecha = COALESCE($7, foto_derecha),
                foto_izquierda = COALESCE($8, foto_izquierda)

            WHERE id_unidad = $9    
            `,
            [
                poliza,
                vigenciaSeguro,
                verificacionBool,
                tarjeta_circulacion,
                frente,
                trasera,
                lateralDerecho,
                lateralIzquierdo,
                id
            ]
        );

        await client.query('COMMIT');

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
    } finally {
        client.release();
    }
});


//Obtener personal (vista)
app.get('/api/personal', async (req, res) =>{

    try {

        const result = await pool.query(`
            SELECT 
                p.id_personal,
                p.nombre,
                p.clave_operativa,
                u.usuario,
                p.foto,
                p.activo,

                CASE 
                    WHEN p.activo = true THEN 'Activo'
                    ELSE 'Inactivo'
                END AS estatus,

                COALESCE(
                    array_agg(DISTINCT r.nombre)
                    FILTER (WHERE r.nombre IS NOT NULL),
                    '{}'
                ) AS roles

            FROM personal p

            LEFT JOIN usuarios u
                ON p.id_personal = u.id_personal
            
            LEFT JOIN personal_roles pr
                ON p.id_personal = pr.id_personal

            LEFT JOIN roles_op r
                ON pr.id_rol = r.id_rol
                
            GROUP BY 
                p.id_personal,
                p.nombre,
                p.clave_operativa,
                u.usuario,
                p.foto,
                p.activo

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
            UPDATE personal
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
app.post('/api/personal', uploadPersonal.single('foto'), 
    async (req, res) => {

    const client = await pool.connect();

    try {

        const {
            nombre_completo,
            clave_operativa,
            correo_personal,
            telefono,
            contacto_emergencia,
            direccion,
            roles_asociados
        } = req.body;

        const rolesArray = roles_asociados
            ? JSON.parse(roles_asociados).map(Number)
            : [];

        const foto = req.file
            ? path.posix.join('uploads', 'personal', clave_operativa, req.file.filename)
            : null;

        await client.query('BEGIN');            

        const personalResult = await client.query(`
            INSERT INTO personal (
                nombre,
                clave_operativa,
                correo,
                telefono,
                contacto_emergencia,
                direccion,
                foto,
                activo                    
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7,true)
            RETURNING id_personal
            
            `,[
                nombre_completo,
                clave_operativa,
                correo_personal,
                telefono,
                contacto_emergencia,
                direccion,
                foto
            ]);

            const id_personal = personalResult.rows[0].id_personal;

            for (const id_rol of rolesArray) {
                await client.query(
                    `
                    INSERT INTO personal_roles (
                        id_personal,
                        id_rol
                    ) 
                    VALUES ($1, $2)    
                    `,
                    [id_personal, id_rol]
                );
            }

            await client.query('COMMIT');

            res.status(201).json({
                success: true,
                message: 'Personal registrado correctamente'
            });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('ERROR AL CREAR PERSONAL:', error);

        res.status(500).json({
            success:false,
            message: error.message
        });

    } finally {
        client.release();
    }
});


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
            SELECT 
                p.id_personal,
                p.nombre,
                p.clave_operativa,
                p.correo,
                p.telefono,
                p.contacto_emergencia,
                p.direccion,
                p.foto,
                p.activo,

                CASE 
                    WHEN p.activo = true THEN 'Activo'
                    ELSE 'Inactivo'
                END AS estatus,
            
            COALESCE(
                array_agg(DISTINCT r.id_rol)
                FILTER (WHERE r.id_rol IS NOT NULL),
                '{}'
            ) AS roles_asociados,
            

            COALESCE(
                array_agg(DISTINCT r.nombre)
                FILTER (WHERE r.nombre IS NOT NULL),
                '{}'
            ) AS roles

            FROM personal p

            LEFT JOIN usuarios u
                ON p.id_personal = u.id_personal
            
            LEFT JOIN personal_roles pr
                ON p.id_personal = pr.id_personal

            LEFT JOIN roles_op r
                ON pr.id_rol = r.id_rol
            
            WHERE p.id_personal = $1
                
            GROUP BY 
                p.id_personal,
                p.nombre,
                p.clave_operativa,
                p.correo,
                p.telefono,
                p.contacto_emergencia,
                p.direccion,
                p.foto,
                p.activo

            ORDER BY p.id_personal ASC            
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

//Editar personal
app.put('/api/personal/:id',uploadPersonal.single('foto'),
    async (req, res) => {
    
        const client = await pool.connect();

        try { 

            const { id } = req.params;

            const {
                nombre_completo,
                telefono,
                correo_personal,
                clave_operativa,
                contacto_emergencia,
                roles_asociados,
                direccion
            } = req.body;

            const rolesArray = roles_asociados
                ? JSON.parse(roles_asociados).map(Number)
                : [];

            const foto = req.file
                ? path.posix.join('uploads', 'personal', clave_operativa, req.file.filename)
                : null;

            await client.query('BEGIN');

            const personalActual = await pool.query(
                `
                SELECT id_personal, foto
                FROM personal
                WHERE id_personal = $1
                `,
                [id]
            );

            if (personalActual.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Personal no encontrado'
                });
            }

            const fotofinal =  foto || personalActual.rows[0].foto;
            
            await pool.query(
                `
                UPDATE personal
                SET
                    nombre = $1,
                    clave_operativa = $2,
                    correo = $3,
                    telefono = $4,
                    contacto_emergencia = $5,
                    direccion = $6,
                    foto = $7
                WHERE id_personal = $8
                `,
                [
                    nombre_completo,
                    clave_operativa,
                    correo_personal,
                    telefono,             
                    contacto_emergencia,
                    direccion,
                    fotofinal,                    
                    id
                ]
            );

            await client.query(
                `
                DELETE FROM personal_roles
                WHERE id_personal = $1
                `,
                [id]
            );

            for (const id_rol of rolesArray) {

                await client.query(
                    `
                    INSERT INTO personal_roles ( 
                        id_personal,
                        id_rol
                    )
                    VALUES ($1, $2)
                    `,
                    [id, id_rol]
                );
            }

            await client.query('COMMIT');

            res.json({
                success: true,
                message: 'Personal actualizado correctamente'
            });

        } catch (error) {
            await client.query('ROLLBACK');

            console.error(error);

            res.status(500).json({
                success: false,
                message: 'Error actualizando personal'
            });
        } finally {
            client.release();
        }
    }
);

//get Aseguradoras
app.get('/api/aseguradora', async (req, res) => {

    try{

        const result = await pool.query(
            `
            SELECT 
                a.*,
            CASE
                WHEN a.activo = true THEN 'Activo'
                ELSE 'Inactivo'
            END AS estatus_aseguradora
            FROM aseguradoras a
            ORDER BY id_aseguradora ASC
            `
        );

        res.json({
            success: true,
            aseguradora: result.rows
        });
    } catch (error) {

        console.error('ERROR CONSULTA ASEGURADORAS:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

//Cambiar estado aseguradora
app.put('/api/aseguradora/:id/estado', async (req, res) => {

    try {

        const { id } = req.params;
        const { estado: activo } = req.body;

        const result = await pool.query(
            `
            UPDATE aseguradoras
            SET activo = $1
            WHERE id_aseguradora = $2
            RETURNING *
            `, [activo, id]);
        
        res.json({
            success: true,
            aseguradora: result.rows[0]
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error actualizando estado aseguradora'
        });
    }
});

//Crear Aseguradora
app.post('/api/aseguradora', async (req, res) => {

    const client = await pool.connect();

    try {

        const {
            nombre,
            telefono,
            correo,
            contacto,
        } = req.body;

        await client.query(
            `
            INSERT INTO aseguradoras (
                nombre,
                telefono,
                correo,
                contacto,
                activo
            )
            VALUES ($1, $2, $3, $4, true)
            `,
            [
                nombre,
                telefono,
                correo,
                contacto
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Aseguradora registrada correctamente'
        });
    } catch (error) {
        
        console.error('ERROR AL REGISTRAR ASEGURADORA:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    } finally {
        client.release();
    }
});

//Editar Aseguradora
app.put('/api/aseguradora/:id', async (req, res) =>{

    const client = await pool.connect();

    try {

        const { id } = req.params;

        const {
            nombre,
            telefono,
            correo,
            contacto,
        } = req.body;

        await client.query('BEGIN');

        const aseguradoraResult = await client.query(
            `
            SELECT id_aseguradora
            FROM aseguradoras
            WHERE id_aseguradora = $1
            `, 
            [id]
        );

        if (aseguradoraResult.rows.length === 0) {

            await client.query('ROLLBACK');

            return res.status(404).json({
                success: false,
                message: 'Aseguradora no encontrada'
            });
        }

        await client.query(
            `
            UPDATE aseguradoras
            SET 
                nombre = $1,
                telefono = $2,
                correo = $3,
                contacto = $4
            WHERE id_aseguradora = $5`,
            [
                nombre,
                telefono,
                correo,
                contacto,
                id
            ]
        );

        await client.query('COMMIT');

        res.json({
            success: true,
            message: 'Aseguradora actualizada correctamente'
        });
    } catch (error) {

        await client.query('ROLLBACK');

        console.error('ERROR AL ACTUALIZAR ASEGURADORA:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    } finally {

        client.release();
    }
});

//Obtener hospitales
app.get('/api/hospitales', async (req, res) => {

    try {

        const result = await pool.query(
            `
            SELECT
                h.*,
            CASE 
                WHEN h.activo = true THEN 'Activo'
                ELSE 'Inactivo'
            END AS estatus_hospital
            FROM hospitales h
            ORDER BY id_hospital ASC
            `
        );

        res.json({
            success: true,
            hospital: result.rows
        });
    } catch (error) {

        console.error('ERROR AL CONSULTAR HOSPITALES:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

//Cambiar estado hopital
app.put('/api/hospital/:id/estado', async (req, res) => {

    try {

        const { id } = req.params;
        const { estado: activo } = req.body;

        const result = await pool.query(
            `
            UPDATE hospitales
            SET activo = $1
            WHERE id_hospital = $2
            RETURNING *
            `, [activo, id]);
        
        res.json({
            success: true,
            hospital: result.rows[0]
        });
    
    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error actualizando estado hospital'
        });
    }
});

//Crear hospitales
app.post('/api/hospital', async (req, res) =>{
    
    const client = await pool.connect();

    try {

        const {
            clave,
            nombre,
            sector,
            direccion,
            estado,
            municipio,
            telefono,
        } = req.body;

        await client.query(
            `
            INSERT INTO hospitales (
                clave,
                nombre,
                sector,
                direccion,
                municipio,
                estado,
                telefono,
                activo
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, true)
            `,
            [
                clave,
                nombre,
                sector,
                direccion,
                municipio,
                estado,
                telefono
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Hospital registrado correctamente'
        });       
    } catch (error) {

        console.error('ERRO AL REGISTRAR HOSPITAL:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    } finally {
        client.release();
    }
});

//Editar hospitales
app.put('/api/hospital/:id', async (req, res) =>{

    const client = await pool.connect();

    try {

        const { id } = req.params;

        const {
            clave,
            nombre,
            sector,
            direccion,
            estado,
            municipio,
            telefono,
        } =  req.body;

        await client.query('BEGIN');

        const hospitalResult = await client.query(
            `
            SELECT id_hospital
            FROM hospitales
            WHERE id_hospital = $1
            `,
            [id]
        );

        if (hospitalResult.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                success: false,
                message: 'Hospital no encontrado'
            });
        }

        await client.query(
            `
            UPDATE hospitales
            SET 
                clave = $1,
                nombre = $2,
                sector = $3,
                direccion = $4,
                municipio = $5,
                estado = $6,
                telefono = $7
            WHERE id_hospital = $8`,
            [
                clave,
                nombre,
                sector,
                direccion,
                municipio,
                estado,
                telefono,
                id
            ]
        );

        await client.query('COMMIT');

        res.json({
            success: true,
            message: 'Hospital actualizado correctamente'
        });
    } catch (error) {

        await client.query('ROLLBACK');

        console.error('ERROR AL ACTUALIZAR HOSPITAL', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    } finally {
        client.release();
    }
});

//Obtener ubicaciones
app.get('/api/ubicaciones', async (req, res) => {

    try {

        const result =await pool.query(
            `
            SELECT
                u.*,
            CASE
                WHEN u.activo = true THEN 'Activo'
                ELSE 'Inactivo'
            END AS estatus_ubicacion
            FROM ubicaciones u
            ORDER BY id_ubicacion ASC
            `
        );

        res.json({
            success: true,
            ubicacion: result.rows
        });
    } catch (error) {

        console.error('ERROR AL CONSULTAR UBICACIONES:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

//Cambiar estado ubicacion
app.put('/api/ubicacion/:id/estado', async (req, res) => {

    try {

        const { id } = req.params;
        const { estado: activo } = req.body;

        const result = await pool.query(
            `
            UPDATE ubicaciones
            SET activo = $1
            WHERE id_ubicacion = $2
            RETURNING *
            `, [activo, id]
        );

        res.json({
            success: true,
            ubicacion: result.rows[0]
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error actualizando estado ubicacion'
        });
    }
});

//Crear ubicaciones
app.post('/api/ubicacion', async (req, res) => {

    const client = await pool.connect();

    try {

        const {
            nombre,
            clave,
            tipo,
            direccion,
            municipio,
            estado,
        } = req.body;

        await client.query(
            `
            INSERT INTO ubicaciones (
                nombre,
                clave,
                tipo,
                direccion,
                municipio,
                estado,
                activo
            )
            VALUES ($1, $2, $3, $4, $5, $6, true)
            `,
            [
                nombre,
                clave,
                tipo,
                direccion,
                municipio,
                estado
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Ubicacion registrada correctamente'
        });
    } catch (error) {
        
        console.error('ERROR AL REGISTRAR UBICACION:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    } finally {
        client.release();
    }
});

//Editar ubicacion
app.put('/api/ubicacion/:id', async (req, res) =>{

    const client = await pool.connect();

    try {

        const { id } = req.params;

        const {
            nombre,
            clave,
            tipo,
            direccion,
            municipio,
            estado,
        } = req.body;

        await client.query('BEGIN');

        const ubicacionResult = await client.query(
            `
            SELECT id_ubicacion
            FROM ubicaciones
            WHERE id_ubicacion = $1
            `,
            [id]
        );

        if (ubicacionResult.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                success: false,
                message: 'Ubicacion no encontrada'
            });
        }

        await client.query(
            `
            UPDATE ubicaciones
            SET 
                nombre = $1,
                clave = $2,
                tipo = $3,
                direccion = $4,
                municipio = $5,
                estado = $6
            WHERE id_ubicacion = $7`,
            [
                nombre,
                clave,
                tipo,
                direccion,
                municipio,
                estado,
                id
            ]
        );

        await client.query('COMMIT');

        res.json({
            success: true,
            message: 'ubicacion actualizada correctamente'
        });
    } catch (error) {

        await client.query('ROLLBACK');

        console.error('ERROR AL  ACTUALIZAR UBICACION:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    } finally {
        client.release();
    }
});

//Obtener tipos
app.get('/api/tipos', async (req, res) => {

    try {

        const result = await pool.query(
            `
            SELECT
                t.*,
            CASE
                WHEN t.activo = true THEN 'Activo'
                ELSE 'Inactivo'
            END AS estatus_tipos
            FROM tipos_activos t
            ORDER BY id_tipo_activo ASC
            `
        );

        res.json({
            success: true,
            tipo: result.rows
        }); 
    } catch (error) {

        console.error('ERROR AL CONSULTAR TIPOS DE ACTIVOS:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

//Cambair estado tipos
app.put('/api/tipos/:id/estado', async (req, res) => {

    try {

        const { id } = req.params;
        const { estado: activo } = req.body;

        const result = await pool.query(
            `
            UPDATE tipos_activos
            SET activo = $1
            WHERE id_tipo_activo = $2
            RETURNING *
            `, [activo, id]
        );

        res.json({
            success: true,
            ubicacion: result.rows[0]
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error actualizando estado tipos activos'
        });
    }
});

//Crear tipos
app.post('/api/tipos', async (req, res) => {

    const client = await pool.connect();

    try {

        const {
            nombre,
            prefijo,
        } = req.body;

        await client.query(
            `
            INSERT INTO tipos_activos ( 
                nombre,
                prefijo,
                ultimo_numero,
                activo
            )
            VALUES ($1, $2, 0, true)
            `,
            [
                nombre,
                prefijo
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Tipo de activo registrado correctamente'
        });
    } catch (error) {

        console.error('ERROR AL REGISTRAR TIPO DE ACTIVO:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    } finally {
        client.release();
    }
});

//Editar tipos
app.put('/api/tipos/:id', async (req, res) => {

    const client = await pool.connect();

    try {

        const { id } = req.params;

        const {
            nombre,
            prefijo
        } = req.body;

        await client.query('BEGIN');

        const tiposResult = await client.query(
            `
            SELECT id_tipo_activo
            FROM tipos_activos
            WHERE id_tipo_activo = $1
            `,
            [id]
        );

        if (tiposResult.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                success: false,
                message: 'Tipo de activo no encntrado'
            });
        }

        await client.query(
            `
            UPDATE tipos_activos
            SET
                nombre = $1,
                prefijo = $2
            WHERE id_tipo_activo = $3
            `,
            [
                nombre,
                prefijo,
                id
            ]
        );

        await client.query('COMMIT');

        res.json({
            success: true,
            message: 'Tipo de activo actualizado correctamente'
        });
    } catch (error) {

        await client.query('ROLLBACK');

        console.error('ERROR AL ACTUALIZAR TIPO ACTIVO:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    } finally {
        client.release();
    }
});


// Obtener Activos
app.get('/api/activos', async (req, res) => {

    try {

        const result = await pool.query(
            `
            SELECT
                a.*,
            CASE 
                WHEN a.activo = true THEN 'Activo'
                ELSE 'Inactivo'
            END AS estatus_activo
            FROM activos a
            ORDER BY id_activo ASC
            `
        );

        res.json({
            success: true,
            material: result.rows
        });
    } catch (error){

        console.error('ERROR AL CONSULTAR ACTIVOS:', error);

        res.status(500).json({
            succes: false,
            message: error.message
        });
    }
});

//Cambiar estado (activo) activos
app.put('/api/activos/:id/estado', async (req, res) => {

    try {

        const { id } = req.params;
        const { estado: activo } = req.body;

        const result = await pool.query(
            `
            UPDATE activos
            SET activo = $1
            WHERE id_activo = $2
            RETURNING *
            `, [activo, id]
        );

        res.json({
            success: true,
            material: result.rows[0]
        });
    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error actualizando estado activo'
        });
    }
});



app.listen(3001, '0.0.0.0', () =>{
    console.log('Servidor en puerto 3001');
});
