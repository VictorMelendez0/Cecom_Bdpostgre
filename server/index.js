const express = require("express");
const cors = require("cors");
const { pool, sepomexpool } = require("./db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const verifyToken = require("./middleware/auth");
const fs = require("fs");
const { resume } = require("react-dom/server");

const app = express();

app.use(cors());
app.use(express.json());

const BASE_UPLOADS = path.join("C:", "ServidorTm", "Uploads", "Unidades");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      const claveUnidad = req.body.clave_unidad;

      if (!claveUnidad) {
        return cb(new Error("Clave de unidad requerida"));
      }

      const unidadPath = path.join(BASE_UPLOADS, claveUnidad);

      if (!fs.existsSync(unidadPath)) {
        fs.mkdirSync(unidadPath, { recursive: true });
      }

      cb(null, unidadPath);
    } catch (error) {
      cb(error);
    }
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);

    let nombreArchivo = "";

    switch (file.fieldname) {
      case "frente":
        nombreArchivo = `frente${extension}`;
        break;

      case "trasera":
        nombreArchivo = `trasera${extension}`;
        break;

      case "lateralDerecho":
        nombreArchivo = `lateral_derecho${extension}`;
        break;

      case "lateralIzquierdo":
        nombreArchivo = `lateral_izquierdo${extension}`;
        break;

      default:
        nombreArchivo = Date.now() + extension;
    }
    cb(null, nombreArchivo);
  },
});

const upload = multer({
  storage,
});

const BASE_UPLOADS_PERSONAL = path.join(
  "C:",
  "ServidorTm",
  "Uploads",
  "Personal",
);

const storage_personal = multer.diskStorage({
  destination: (req, file, cb) => {
    console.log("BODY EN MULTER:", req.body);
    console.log("CLAVE:", req.body.clave_operativa);

    const clave = req.body.clave_operativa || "SIN_CLAVE";

    const carpetaPersonal = path.join(BASE_UPLOADS_PERSONAL, clave);

    if (!fs.existsSync(carpetaPersonal)) {
      fs.mkdirSync(carpetaPersonal, { recursive: true });
    }

    cb(null, carpetaPersonal);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);

    cb(null, `perfil${extension}`);
  },
});

const uploadPersonal = multer({
  storage: storage_personal,
});

app.use("/uploads", express.static(path.join("C:", "ServidorTm", "Uploads")));

//Obtener Estados
app.get("/api/estados", async (req, res) => {
  try {
    const result = await sepomexpool.query(
      `
            SELECT id, nombre 
            FROM estado
            ORDER BY nombre ASC
            `,
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener estados:", error);
    res.status(500).json({ error: "Error al obtener estados" });
  }
});

//Obtener municipios por estado
app.get("/api/municipios/:estadoId", async (req, res) => {
  const { estadoId } = req.params;

  try {
    const result = await sepomexpool.query(
      `SELECT id, nombre 
             FROM municipio WHERE estado_id = $1
             ORDER BY nombre ASC`,
      [estadoId],
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener municipios:", error);
    res.status(500).json({ error: "Error al obtener municipios" });
  }
});

//Datos Cp
app.get("/api/direccion/:cp", async (req, res) => {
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
      [cp],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Codigo psotal no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error al obtener direccion:", error);
    res.status(500).json({ error: "Error al obtener direccion" });
  }
});

//Obtener colonias por CP y municipio
app.get("/api/colonias/:cp/:municipioId", async (req, res) => {
  const { cp, municipioId } = req.params;
  try {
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
      [cp, municipioId],
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener colonias:", error);
    res.status(500).json({ error: "Error al obtener colonias" });
  }
});

//Obtener colonias por municipio
app.get("/api/colonias/:municipioId", async (req, res) => {
  const { municipioId } = req.params;
  try {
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
      [municipioId],
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener colonias: ", error);
    res.status(500).json({ error: "Error al obtener colonias" });
  }
});

//LOGIN
app.post("/api/login", async (req, res) => {
  try {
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
      [usuario],
    );

    if (result.rows.length === 0) {
      res.status(401).json({
        success: false,
        message: "Usuario no encontrado",
      });
    }

    const user = result.rows[0];

    const passwordCorrecto = await bcrypt.compare(password, user.password_hash);

    if (!passwordCorrecto) {
      return res.status(401).json({
        success: false,
        message: "Contraseña incorrecta",
      });
    }

    await pool.query(
      `
            UPDATE usuarios
            SET ultimo_acceso = NOW()
            WHERE id_usuario = $1`,
      [user.id_usuario],
    );

    const token = jwt.sign(
      {
        id: user.id_usuario,
        usuario: user.nombre,
        rol: user.nombre_rol,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "8h",
      },
    );

    res.json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error del servidor",
    });
  }
});

app.get("/api/dashboard-data", verifyToken, (req, res) => {
  res.json({
    success: true,
    message: "Acceso autorizado",
    user: req.user,
  });
});

//obtener lista rol_sistema
app.get("/api/rol_sistema", async (req, res) => {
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
      roles_sistema: result.rows,
    });
  } catch (error) {
    console.error("ERROR CONSULTA ROLES_SISTEMA", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//obtener lista roles_op
app.get("/api/roles_op", async (req, res) => {
  try {
    const result = await pool.query(`
            SELECT 
                id_rol,
                nombre
            FROM roles_op
            WHERE activo = true
            ORDER BY nombre ASC
        `);

    res.json({
      success: true,
      roles_op: result.rows,
    });
  } catch (error) {
    console.error("ERROR CONSULTA ROLES_OPERATIVOS", error);

    res.statu;
  }
});

//Obtener usuario
app.get("/api/usuarios", async (req, res) => {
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
      usuarios: result.rows,
    });
  } catch (error) {
    console.error("ERROR CONSULTA DE USUARIOS:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//Cambiar estado usuario
app.put("/api/usuarios/:id/estado", async (req, res) => {
  try {
    const { id } = req.params;
    const { estado: activo } = req.body;

    const result = await pool.query(
      `
            UPDATE usuarios
            SET activo = $1
            WHERE id_usuario = $2
            RETURNING *    
        `,
      [activo, id],
    );

    res.json({
      success: true,
      usuario: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error actualizando usuario",
    });
  }
});

//Crear Usuario
app.post("/api/usuarios", uploadPersonal.single("foto"), async (req, res) => {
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
      ? path.posix.join(
          "uploads",
          "personal",
          clave_operativa,
          req.file.filename,
        )
      : null;

    const usuarioExistente = await client.query(
      `
            SELECT id_usuario
            FROM usuarios
            WHERE usuario = $1
            `,
      [usuario],
    );

    if (usuarioExistente.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "El usuario ya existe",
      });
    }

    await client.query("BEGIN");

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
        foto,
      ],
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
        [id_personal, id_rol],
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
      [id_personal, nombre, usuario, passwordHash, rol_sistema],
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Usuario creado correctamente",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("ERROR COMPLETO:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

//Editar Usuario
app.put("/api/usuarios/:id", async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;

    const { nombre, usuario, rol_sistema, clave_operativa } = req.body;

    await client.query("BEGIN");

    const usuarioResult = await client.query(
      `
            SELECT id_personal
            FROM usuarios
            WHERE id_usuario = $1`,
      [id],
    );

    if (usuarioResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Usuario no encontrado",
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
      [nombre, usuario, rol_sistema, id],
    );

    await client.query(
      `
            UPDATE personal
            SET 
                nombre = $1,
                clave_operativa = $2
            WHERE id_personal = $3`,
      [nombre, clave_operativa, id_personal],
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "Usuario actualizado correctamente",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("ERROR AL ACTUALIZAR USUARIO: ", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

//Cambiar Contraseña
app.put("/api/usuarios/:id/password", async (req, res) => {
  try {
    const idUsuario = Number(req.params.id);
    const { password } = req.body;

    if (!Number.isInteger(idUsuario)) {
      return res.status(400).json({
        success: false,
        message: "ID de usuario invalido",
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "La contraseña debe tener minimo 6 caracteres",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await pool.query(
      `
            UPDATE usuarios
            SET password_hash = $1
            WHERE id_usuario = $2
            `,
      [passwordHash, idUsuario],
    );

    res.json({
      success: true,
      message: "Contraseña actualizada",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error del servidor",
    });
  }
});

//Obtener unidades
app.get("/api/unidades", async (req, res) => {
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
      unidades: result.rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error obteniendo unidades",
    });
  }
});

//Cambiar estado unidad
app.put("/api/unidades/:id/estado", async (req, res) => {
  try {
    const { id } = req.params;
    const { estado: activo } = req.body;

    const result = await pool.query(
      `
            UPDATE unidades
            SET activo = $1
            WHERE id_unidad = $2
            RETURNING *    
        `,
      [activo, id],
    );

    res.json({
      success: true,
      unidades: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error actualizando unidad",
    });
  }
});

//Crear unidad
app.post(
  "/api/unidades",
  upload.fields([
    { name: "frente", maxCount: 1 },
    { name: "trasera", maxCount: 1 },
    { name: "lateralDerecho", maxCount: 1 },
    { name: "lateralIzquierdo", maxCount: 1 },
  ]),
  async (req, res) => {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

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
        vigencia_poliza,
      } = req.body;

      const frente = req.files?.frente?.[0]
        ? path.posix.join(
            "uploads",
            "unidades",
            clave_unidad,
            req.files.frente[0].filename,
          )
        : null;

      const trasera = req.files?.trasera?.[0]
        ? path.posix.join(
            "uploads",
            "unidades",
            clave_unidad,
            req.files.trasera[0].filename,
          )
        : null;

      const lateralDerecho = req.files?.lateralDerecho?.[0]
        ? path.posix.join(
            "uploads",
            "unidades",
            clave_unidad,
            req.files.lateralDerecho[0].filename,
          )
        : null;

      const lateralIzquierdo = req.files?.lateralIzquierdo?.[0]
        ? path.posix.join(
            "uploads",
            "unidades",
            clave_unidad,
            req.files.lateralIzquierdo[0].filename,
          )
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
        [clave_unidad, placa, tipo_unidad, marca, modelo, numero_serie],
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
          verificacion,
        ],
      );

      await client.query("COMMIT");

      res.json({
        success: true,
        message: "Unidad registrada",
      });
    } catch (error) {
      await client.query("ROLLBACK");

      console.error(error);

      res.status(500).json({
        success: false,
        message: "Error creando unidad",
      });
    } finally {
      client.release();
    }
  },
);

//Pedir datos de unidad por id
app.get("/api/unidades/:id", async (req, res) => {
  try {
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
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Unidad no encontrada",
      });
    }
    res.json({
      success: true,
      unidad: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error obteniendo unidades",
    });
  }
});

//Editar Unidad
app.put(
  "/api/unidades/:id",

  upload.fields([
    { name: "frente", maxCount: 1 },
    { name: "trasera", maxCount: 1 },
    { name: "lateralDerecho", maxCount: 1 },
    { name: "lateralIzquierdo", maxCount: 1 },
  ]),

  async (req, res) => {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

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
        vigencia_poliza,
      } = req.body;

      const vigenciaSeguro =
        vigencia_poliza && vigencia_poliza.trim() !== ""
          ? vigencia_poliza
          : null;

      const verificacionBool = verificacion === true || verificacion === "true";

      const frente = req.files?.frente?.[0]
        ? path.posix.join(
            "uploads",
            "unidades",
            clave_unidad,
            req.files.frente[0].filename,
          )
        : null;

      const trasera = req.files?.trasera?.[0]
        ? path.posix.join(
            "uploads",
            "unidades",
            clave_unidad,
            req.files.trasera[0].filename,
          )
        : null;

      const lateralDerecho = req.files?.lateralDerecho?.[0]
        ? path.posix.join(
            "uploads",
            "unidades",
            clave_unidad,
            req.files.lateralDerecho[0].filename,
          )
        : null;

      const lateralIzquierdo = req.files?.lateralIzquierdo?.[0]
        ? path.posix.join(
            "uploads",
            "unidades",
            clave_unidad,
            req.files.lateralIzquierdo[0].filename,
          )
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
        [clave_unidad, placa, tipo_unidad, marca, modelo, numero_serie, id],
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
          id,
        ],
      );

      await client.query("COMMIT");

      res.json({
        success: true,
        message: "Unidad actualizada correctamente",
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Error actualizando unidad",
      });
    } finally {
      client.release();
    }
  },
);

//Obtener personal (vista)
app.get("/api/personal", async (req, res) => {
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
                    jsonb_agg(
                        DISTINCT jsonb_build_object(
                            'id_rol', r.id_rol,
                            'nombre', r.nombre
                        )
                    ) FILTER (WHERE r.id_rol IS NOT NULL),
                    '[]'::jsonb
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
      personal: result.rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error obteniendo personal",
    });
  }
});

//Cambiar estado personal
app.put("/api/personal/:id/estado", async (req, res) => {
  try {
    const { id } = req.params;
    const { estado: activo } = req.body;

    const result = await pool.query(
      `
            UPDATE personal
            SET activo = $1
            WHERE id_personal = $2
            RETURNING *    
        `,
      [activo, id],
    );

    res.json({
      success: true,
      personal: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error actualizando personal",
    });
  }
});

//Crear personal
app.post("/api/personal", uploadPersonal.single("foto"), async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      nombre_completo,
      clave_operativa,
      correo_personal,
      telefono,
      contacto_emergencia,
      direccion,
      roles_asociados,
    } = req.body;

    const rolesArray = roles_asociados
      ? JSON.parse(roles_asociados).map(Number)
      : [];

    const foto = req.file
      ? path.posix.join(
          "uploads",
          "personal",
          clave_operativa,
          req.file.filename,
        )
      : null;

    await client.query("BEGIN");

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
            VALUES ($1,$2,$3,$4,$5,$6,$7,true)
            RETURNING id_personal
            
            `,
      [
        nombre_completo,
        clave_operativa,
        correo_personal,
        telefono,
        contacto_emergencia,
        direccion,
        foto,
      ],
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
        [id_personal, id_rol],
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Personal registrado correctamente",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("ERROR AL CREAR PERSONAL:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

// Endpoint de diagnóstico
app.get("/api/diagnostico-sepomex", async (req, res) => {
  try {
    // Probar conexión
    const testQuery = await sepomexpool.query("SELECT NOW() as tiempo");

    // Contar registros
    const estadosCount = await sepomexpool.query(
      "SELECT COUNT(*) as total FROM estado",
    );
    const municipiosCount = await sepomexpool.query(
      "SELECT COUNT(*) as total FROM municipio",
    );
    const cpCount = await sepomexpool.query(
      "SELECT COUNT(*) as total FROM codigo_postal",
    );
    const coloniasCount = await sepomexpool.query(
      "SELECT COUNT(*) as total FROM colonia",
    );

    res.json({
      conexion: "OK",
      tiempo_servidor: testQuery.rows[0].tiempo,
      registros: {
        estados: estadosCount.rows[0].total,
        municipios: municipiosCount.rows[0].total,
        codigos_postales: cpCount.rows[0].total,
        colonias: coloniasCount.rows[0].total,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
      stack: error.stack,
    });
  }
});

//obtener detalles de personal editar
app.get("/api/personal/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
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
        `,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No se encontro el registro de personal solicitado",
      });
    }

    res.json({
      success: true,
      personal: result.rows[0],
    });
  } catch (error) {
    console.error("Error al obtener los detalles del personal:", error);
    res.status(500).json({
      success: false,
      message: "Error del servidor al obtener informacion",
    });
  }
});

//Editar personal
app.put(
  "/api/personal/:id",
  uploadPersonal.single("foto"),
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
        direccion,
      } = req.body;

      const rolesArray = roles_asociados
        ? JSON.parse(roles_asociados).map(Number)
        : [];

      const foto = req.file
        ? path.posix.join(
            "uploads",
            "personal",
            clave_operativa,
            req.file.filename,
          )
        : null;

      await client.query("BEGIN");

      const personalActual = await pool.query(
        `
                SELECT id_personal, foto
                FROM personal
                WHERE id_personal = $1
                `,
        [id],
      );

      if (personalActual.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Personal no encontrado",
        });
      }

      const fotofinal = foto || personalActual.rows[0].foto;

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
          id,
        ],
      );

      await client.query(
        `
                DELETE FROM personal_roles
                WHERE id_personal = $1
                `,
        [id],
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
          [id, id_rol],
        );
      }

      await client.query("COMMIT");

      res.json({
        success: true,
        message: "Personal actualizado correctamente",
      });
    } catch (error) {
      await client.query("ROLLBACK");

      console.error(error);

      res.status(500).json({
        success: false,
        message: "Error actualizando personal",
      });
    } finally {
      client.release();
    }
  },
);

//get Aseguradoras
app.get("/api/aseguradora", async (req, res) => {
  try {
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
            `,
    );

    res.json({
      success: true,
      aseguradora: result.rows,
    });
  } catch (error) {
    console.error("ERROR CONSULTA ASEGURADORAS:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//Cambiar estado aseguradora
app.put("/api/aseguradora/:id/estado", async (req, res) => {
  try {
    const { id } = req.params;
    const { estado: activo } = req.body;

    const result = await pool.query(
      `
            UPDATE aseguradoras
            SET activo = $1
            WHERE id_aseguradora = $2
            RETURNING *
            `,
      [activo, id],
    );

    res.json({
      success: true,
      aseguradora: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error actualizando estado aseguradora",
    });
  }
});

//Crear Aseguradora
app.post("/api/aseguradora", async (req, res) => {
  const client = await pool.connect();

  try {
    const { nombre, telefono, correo, contacto } = req.body;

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
      [nombre, telefono, correo, contacto],
    );

    res.status(201).json({
      success: true,
      message: "Aseguradora registrada correctamente",
    });
  } catch (error) {
    console.error("ERROR AL REGISTRAR ASEGURADORA:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

//Editar Aseguradora
app.put("/api/aseguradora/:id", async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;

    const { nombre, telefono, correo, contacto } = req.body;

    await client.query("BEGIN");

    const aseguradoraResult = await client.query(
      `
            SELECT id_aseguradora
            FROM aseguradoras
            WHERE id_aseguradora = $1
            `,
      [id],
    );

    if (aseguradoraResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Aseguradora no encontrada",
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
      [nombre, telefono, correo, contacto, id],
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "Aseguradora actualizada correctamente",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("ERROR AL ACTUALIZAR ASEGURADORA:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

//Obtener hospitales
app.get("/api/hospitales", async (req, res) => {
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
            `,
    );

    res.json({
      success: true,
      hospital: result.rows,
    });
  } catch (error) {
    console.error("ERROR AL CONSULTAR HOSPITALES:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//Cambiar estado hopital
app.put("/api/hospital/:id/estado", async (req, res) => {
  try {
    const { id } = req.params;
    const { estado: activo } = req.body;

    const result = await pool.query(
      `
            UPDATE hospitales
            SET activo = $1
            WHERE id_hospital = $2
            RETURNING *
            `,
      [activo, id],
    );

    res.json({
      success: true,
      hospital: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error actualizando estado hospital",
    });
  }
});

//Crear hospitales
app.post("/api/hospital", async (req, res) => {
  const client = await pool.connect();

  try {
    const { clave, nombre, sector, direccion, estado, municipio, telefono } =
      req.body;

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
      [clave, nombre, sector, direccion, municipio, estado, telefono],
    );

    res.status(201).json({
      success: true,
      message: "Hospital registrado correctamente",
    });
  } catch (error) {
    console.error("ERRO AL REGISTRAR HOSPITAL:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

//Editar hospitales
app.put("/api/hospital/:id", async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;

    const { clave, nombre, sector, direccion, estado, municipio, telefono } =
      req.body;

    await client.query("BEGIN");

    const hospitalResult = await client.query(
      `
            SELECT id_hospital
            FROM hospitales
            WHERE id_hospital = $1
            `,
      [id],
    );

    if (hospitalResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Hospital no encontrado",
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
      [clave, nombre, sector, direccion, municipio, estado, telefono, id],
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "Hospital actualizado correctamente",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("ERROR AL ACTUALIZAR HOSPITAL", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

//Obtener ubicaciones
app.get("/api/ubicaciones", async (req, res) => {
  try {
    const result = await pool.query(
      `
            SELECT
                u.*,
            CASE
                WHEN u.activo = true THEN 'Activo'
                ELSE 'Inactivo'
            END AS estatus_ubicacion
            FROM ubicaciones u
            ORDER BY id_ubicacion ASC
            `,
    );

    res.json({
      success: true,
      ubicacion: result.rows,
    });
  } catch (error) {
    console.error("ERROR AL CONSULTAR UBICACIONES:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//Cambiar estado ubicacion
app.put("/api/ubicacion/:id/estado", async (req, res) => {
  try {
    const { id } = req.params;
    const { estado: activo } = req.body;

    const result = await pool.query(
      `
            UPDATE ubicaciones
            SET activo = $1
            WHERE id_ubicacion = $2
            RETURNING *
            `,
      [activo, id],
    );

    res.json({
      success: true,
      ubicacion: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error actualizando estado ubicacion",
    });
  }
});

//Crear ubicaciones
app.post("/api/ubicacion", async (req, res) => {
  const client = await pool.connect();

  try {
    const { nombre, clave, tipo, direccion, municipio, estado } = req.body;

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
      [nombre, clave, tipo, direccion, municipio, estado],
    );

    res.status(201).json({
      success: true,
      message: "Ubicacion registrada correctamente",
    });
  } catch (error) {
    console.error("ERROR AL REGISTRAR UBICACION:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

//Editar ubicacion
app.put("/api/ubicacion/:id", async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;

    const { nombre, clave, tipo, direccion, municipio, estado } = req.body;

    await client.query("BEGIN");

    const ubicacionResult = await client.query(
      `
            SELECT id_ubicacion
            FROM ubicaciones
            WHERE id_ubicacion = $1
            `,
      [id],
    );

    if (ubicacionResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Ubicacion no encontrada",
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
      [nombre, clave, tipo, direccion, municipio, estado, id],
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "ubicacion actualizada correctamente",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("ERROR AL  ACTUALIZAR UBICACION:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

//Obtener tipos
app.get("/api/tipos", async (req, res) => {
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
            `,
    );

    res.json({
      success: true,
      tipo: result.rows,
    });
  } catch (error) {
    console.error("ERROR AL CONSULTAR TIPOS DE ACTIVOS:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//Cambair estado tipos
app.put("/api/tipos/:id/estado", async (req, res) => {
  try {
    const { id } = req.params;
    const { estado: activo } = req.body;

    const result = await pool.query(
      `
            UPDATE tipos_activos
            SET activo = $1
            WHERE id_tipo_activo = $2
            RETURNING *
            `,
      [activo, id],
    );

    res.json({
      success: true,
      ubicacion: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error actualizando estado tipos activos",
    });
  }
});

//Crear tipos
app.post("/api/tipos", async (req, res) => {
  const client = await pool.connect();

  try {
    const { nombre, prefijo } = req.body;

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
      [nombre, prefijo],
    );

    res.status(201).json({
      success: true,
      message: "Tipo de activo registrado correctamente",
    });
  } catch (error) {
    console.error("ERROR AL REGISTRAR TIPO DE ACTIVO:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

//Editar tipos
app.put("/api/tipos/:id", async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;

    const { nombre, prefijo } = req.body;

    await client.query("BEGIN");

    const tiposResult = await client.query(
      `
            SELECT id_tipo_activo
            FROM tipos_activos
            WHERE id_tipo_activo = $1
            `,
      [id],
    );

    if (tiposResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Tipo de activo no encntrado",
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
      [nombre, prefijo, id],
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "Tipo de activo actualizado correctamente",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("ERROR AL ACTUALIZAR TIPO ACTIVO:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

// Obtener Activos
app.get("/api/activos", async (req, res) => {
  try {
    const result = await pool.query(
      `
            SELECT
                a.*,
                t.nombre AS nombre_tipo,
            CASE 
                WHEN a.activo = true THEN 'Activo'
                ELSE 'Inactivo'
            END AS estatus_activo
            FROM activos a
            INNER JOIN tipos_activos t
                ON a.id_tipo_activo = t.id_tipo_activo
            ORDER BY a.id_activo ASC
            `,
    );

    res.json({
      success: true,
      material: result.rows,
    });
  } catch (error) {
    console.error("ERROR AL CONSULTAR ACTIVOS:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//Cambiar estado (activo) activos
app.put("/api/activos/:id/estado", async (req, res) => {
  try {
    const { id } = req.params;
    const { estado: activo } = req.body;

    const result = await pool.query(
      `
            UPDATE activos
            SET activo = $1
            WHERE id_activo = $2
            RETURNING *
            `,
      [activo, id],
    );

    res.json({
      success: true,
      material: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error actualizando estado activo",
    });
  }
});

//Crear tipos
app.post("/api/activos", async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      id_tipo_activo,
      nombre,
      marca,
      modelo,
      numero_serie,
      cantidad,
      estatus,
      observaciones,
    } = req.body;

    if (!id_tipo_activo) {
      return res.status(400).json({
        success: false,
        message: "Debes seleccionar un tipo de activo",
      });
    }

    if (!nombre?.trim()) {
      return res.status(400).json({
        success: false,
        message: "El nombre del activo es obligatorio",
      });
    }

    await client.query("BEGIN");

    const tipoResult = await client.query(
      `
            UPDATE tipos_activos
            SET ultimo_numero = ultimo_numero + 1
            WHERE id_tipo_activo = $1
                AND activo = true
            RETURNING
                id_tipo_activo,
                nombre,
                prefijo,
                ultimo_numero 
            `,
      [id_tipo_activo],
    );

    if (tipoResult.rows.length === 0) {
      throw new Error("El tipo de activo no existe o esta inactivo");
    }

    const tipoActivo = tipoResult.rows[0];

    if (!tipoActivo.prefijo) {
      throw new Error("El activo seleccionado no tiene un prefijo asignado");
    }

    const clave = `${tipoActivo.prefijo}-${String(
      tipoActivo.ultimo_numero,
    ).padStart(3, "0")}`;

    const activoResult = await client.query(
      `
            INSERT INTO activos (
                id_tipo_activo,
                clave,
                nombre,
                marca,
                modelo,
                numero_serie,
                cantidad,
                estatus,
                observaciones,
                activo
            )
            VALUES ($1, $2, $3, $4,
            $5, $6, $7, $8, $9, true)
            `,
      [
        id_tipo_activo,
        clave,
        nombre,
        marca,
        modelo,
        numero_serie,
        cantidad,
        estatus,
        observaciones,
      ],
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Activo registrado correctamente",
      activo: activoResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("ERROR AL REGISTRAR ACTIVO:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Ya existe un activo con la clave generada",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

//Editar activo
app.put("/api/activos/:id", async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;

    const {
      id_tipo_activo,
      nombre,
      marca,
      modelo,
      numero_serie,
      cantidad,
      estatus,
      observaciones,
    } = req.body;

    if (!id_tipo_activo) {
      return res.status(400).json({
        success: false,
        message: "Debes seleccionar un tipo de activo",
      });
    }

    if (!nombre?.trim()) {
      return res.status(400).json({
        success: false,
        message: "El nombre del activo es obligatorio",
      });
    }

    await client.query("BEGIN");

    const activoActualResult = await client.query(
      `
            SELECT 
                id_activo,
                id_tipo_activo,
                clave
            FROM activos
            WHERE id_activo = $1
            FOR UPDATE
            `,
      [id],
    );

    if (activoActualResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Activo no encontrado",
      });
    }

    const activoActual = activoActualResult.rows[0];

    const cambioTipo =
      Number(activoActual.id_tipo_activo) !== Number(id_tipo_activo);

    let claveFinal = activoActual.clave;

    if (cambioTipo) {
      const tipoResult = await client.query(
        `
                UPDATE tipos_activos
                SET ultimo_numero = ultimo_numero + 1
                WHERE id_tipo_activo = $1
                    AND activo = true
                RETURNING 
                    id_tipo_activo,
                    prefijo,
                    ultimo_numero 
                `,
        [id_tipo_activo],
      );

      if (tipoResult.rows.length === 0) {
        throw new Error("El nuevo tipo de activo no existe o esta inactivo");
      }

      const nuevoTipo = tipoResult.rows[0];

      if (!nuevoTipo.prefijo) {
        throw new Error("El nuevo tipo de activo no tiene prefijo asignado");
      }

      claveFinal = `${nuevoTipo.prefijo}-${String(
        nuevoTipo.ultimo_numero,
      ).padStart(3, "0")}`;
    }

    const activoActualizadoResult = await client.query(
      `
            UPDATE activos
            SET
                id_tipo_activo = $1,
                clave = $2,
                nombre = $3,
                marca = $4,
                modelo = $5,
                numero_serie = $6,
                cantidad = $7,
                estatus = $8,
                observaciones = $9
            WHERE id_activo = $10
            RETURNING *
            `,
      [
        id_tipo_activo,
        claveFinal,
        nombre,
        marca?.trim() || null,
        modelo?.trim() || null,
        numero_serie?.trim() || null,
        cantidad,
        estatus,
        observaciones?.trim() || null,
        id,
      ],
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: cambioTipo
        ? "Activo actualizado clave reasignada correctamente"
        : "Activo actualizado correctamente",
      cambio_tipo: cambioTipo,
      activo: activoActualizadoResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Error al editar activo:", error);

    if (error.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "Ya existe un activo con la clave generada",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
});

//obtener nombres tipo servicio
app.get("/api/tiposServicios", async (req, res) => {
  try {
    const result = await pool.query(
      `
            SELECT
                id_tipo_servicio,
                nombre
            FROM tipo_servicio
            ORDER BY id_tipo_servicio ASC
            `,
    );

    res.json({
      success: true,
      tiposServ: result.rows,
    });
  } catch (error) {
    console.error("ERROR CONSULTANDO TIPOS SERVICIOS:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//Obtener servicios
app.get("/api/servicios", async (req, res) => {
  try {
    const result = await pool.query(
      `
            SELECT 
                sp.*,
                sc.*,
                ts.nombre AS tipos_serv,
            CASE 
                WHEN sp.activo = true THEN 'Activo'
                ELSE 'Inactivo'
            END AS estatus_servicio

            FROM servicio_prestado sp

            LEFT JOIN servicio_costos sc
                ON sp.id_servicio_prestado = sc.id_servicio_prestado
            
            LEFT JOIN tipo_servicio ts
                ON sp.id_tipo_servicio = ts.id_tipo_servicio          
            
            ORDER BY sp.id_servicio_prestado ASC
            `,
    );

    res.json({
      success: true,
      service: result.rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error obteniendo servicios prestados",
    });
  }
});

//Cambiar estado servicios
app.put("/api/servicios/:id/estado", async (req, res) => {
  try {
    const { id } = req.params;
    const { estado: activo } = req.body;

    const result = await pool.query(
      `
            UPDATE servicio_prestado
            SET activo = $1
            WHERE id_servicio_prestado = $2
            RETURNING *
            `,
      [activo, id],
    );

    res.json({
      success: true,
      personal: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error actualizando servicio",
    });
  }
});

//Crear servicios
app.post("/api/servicios", async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const {
      id_tipo_servicio,
      nombre,
      descripcion,
      extras,
      costo_base,
      costo_km,
      costo_espera,
      horas_espera,
    } = req.body;

    const servicioResult = await client.query(
      `
            INSERT INTO servicio_prestado (
                id_tipo_servicio,
                nombre,
                descripcion,
                extras,
                activo
            )
            VALUES ($1, $2, $3, $4, true)
            RETURNING id_servicio_prestado
            `,
      [
        id_tipo_servicio || null,
        nombre || null,
        descripcion || null,
        extras || null,
      ],
    );

    const id_servicio_prestado = servicioResult.rows[0].id_servicio_prestado;

    await client.query(
      `
            INSERT INTO servicio_costos (
                id_servicio_prestado,
                costo_base,
                costo_km,
                costo_espera,
                horas_espera
            )
            VALUES($1, $2, $3, $4, $5)
            `,
      [
        id_servicio_prestado,
        costo_base !== "" ? costo_base : null,
        costo_km !== "" ? costo_km : null,
        costo_espera !== "" ? costo_espera : null,
        horas_espera !== "" ? horas_espera : null,
      ],
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "Servicio registrado",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error registrando servicio",
    });
  } finally {
    client.release();
  }
});

//Editar Servicios
app.put("/api/servicios/:id", async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { id } = req.params;

    const {
      id_tipo_servicio,
      nombre,
      descripcion,
      extras,
      costo_base,
      costo_km,
      costo_espera,
      horas_espera,
    } = req.body;

    const result = await client.query(
      `
            UPDATE servicio_prestado
            SET 
                id_tipo_servicio = $1,
                nombre = $2,
                descripcion = $3,
                extras = $4
            WHERE id_servicio_prestado = $5
            RETURNING *
            `,
      [id_tipo_servicio, nombre, descripcion, extras, id],
    );

    await client.query(
      `
            UPDATE servicio_costos
            SET
                costo_base = $1,
                costo_km = $2,
                costo_espera = $3,
                horas_espera = $4
            WHERE id_servicio_prestado = $5
            `,
      [costo_base, costo_km, costo_espera, horas_espera, id],
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "Servicio editado correctamente",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error actualizando servicio",
    });
  } finally {
    client.release();
  }
});

//Registro en Asignacion de unidades
app.post("/api/asignaciones", async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      id_unidad,
      id_ubicacion,
      fecha_inicio,
      fecha_final,
      km_inicial,
      observaciones,
      activos_asig,
      personal_asig,
    } = req.body;

    const activosArray = Array.isArray(activos_asig)
      ? activos_asig.map(Number)
      : [];

    const personalArray = Array.isArray(personal_asig) ? personal_asig : [];

    await client.query("BEGIN");

    const asigResult = await client.query(
      `
            INSERT INTO asignaciones (
                id_unidad,
                id_ubicacion,
                fecha_inicio,
                fecha_final,
                km_inicial,
                km_final,
                estatus,
                observaciones,
                activo
            )
            VALUES ($1, $2, $3, $4, $5, 0, 'activa', $6, true)
            RETURNING id_asignacion
            `,
      [
        id_unidad,
        id_ubicacion,
        fecha_inicio,
        fecha_final,
        km_inicial,
        observaciones,
      ],
    );

    const id_asignacion = asigResult.rows[0].id_asignacion;

    for (const id_activo of activosArray) {
      await client.query(
        `
                INSERT INTO asignacion_equipo (
                    id_asignacion,
                    id_activo
                )
                VALUES ($1, $2)
                `,
        [id_asignacion, id_activo],
      );
    }

    for (const persona of personalArray) {
      await client.query(
        `
                INSERT INTO asignacion_personal (
                    id_asignacion,
                    id_personal,
                    id_rol
                )
                VALUES ($1, $2, $3)
                `,
        [id_asignacion, persona.id_personal, persona.id_rol],
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Asignacion registrada correctamente",
      id_asignacion,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Error al registrar asignacion:", error);

    res.status(500).json({
      success: false,
      message: "Error al registrar la asignacion",
      error: error.message,
    });
  } finally {
    client.release();
  }
});

//obtener asignaciones de unidades
app.get("/api/asignaciones", async (req, res) => {
  try {
    await pool.query(
      `
            UPDATE asignaciones
                SET estatus = 'finalizado',
                    activo = false
            WHERE activo = true
                AND fecha_final IS NOT NULL
                AND fecha_final <= NOW();
            `,
    );

    const result = await pool.query(
      `
            SELECT 
                a.id_asignacion,
                a.id_unidad,
                a.id_ubicacion,
                a.fecha_inicio,
                a.fecha_final,
                a.km_inicial,
                a.estatus,
                a.observaciones,
                a.activo,
                u.clave_unidad,
                u.tipo_unidad,
                ub.nombre AS nombre_ubicacion,

                COALESCE (
                    json_agg(
                        DISTINCT jsonb_build_object(
                            'id_personal', ap.id_personal,
                            'nombre_personal', p.nombre,
                            'id_rol', ap.id_rol
                        )    
                    ) FILTER (WHERE ap.id_personal IS NOT NULL),
                     '[]'
                ) AS personal,

                COALESCE (
                    json_agg(
                        DISTINCT jsonb_build_object(
                            'id_activo', ae.id_activo,
                            'nombre_activo', ac.nombre,
                            'id_tipo_activo', ac.id_tipo_activo
                        )
                    ) FILTER (WHERE ae.id_activo IS NOT NULL),
                     '[]'
                ) AS equipos
                
            FROM asignaciones a

            INNER JOIN unidades u
                ON a.id_unidad = u.id_unidad

            INNER JOIN ubicaciones ub
                ON a.id_ubicacion = ub.id_ubicacion

            LEFT JOIN asignacion_personal ap
                ON a.id_asignacion = ap.id_asignacion

            LEFT JOIN personal p
                ON ap.id_personal = p.id_personal

            LEFT JOIN asignacion_equipo ae
                ON a.id_asignacion = ae.id_asignacion
            
            LEFT JOIN activos ac
                ON ae.id_activo = ac.id_activo
            

            GROUP BY 
                a.id_asignacion,
                a.id_unidad,
                a.id_ubicacion,
                a.fecha_inicio,
                a.fecha_final,
                a.km_inicial,
                a.estatus,
                a.observaciones,
                a.activo,
                u.clave_unidad,
                u.tipo_unidad,
                ub.nombre

            ORDER BY a.id_asignacion;
            `,
    );

    res.json({
      success: true,
      asignaciones: result.rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error al obtener asignaciones",
    });
  }
});

//Editar asignacion
app.put("/api/asignacion/:id", async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { id } = req.params;

    const {
      id_unidad,
      id_ubicacion,
      fecha_final,
      km_inicial,
      observaciones,
      activos_asig,
      personal_asig,
    } = req.body;

    const activosArray = Array.isArray(activos_asig)
      ? activos_asig.map(Number)
      : [];

    const personalArray = Array.isArray(personal_asig) ? personal_asig : [];

    const result = await client.query(
      `
            UPDATE asignaciones
            SET 
                id_unidad = $1,
                id_ubicacion = $2,
                fecha_final = $3,
                km_inicial = $4,
                observaciones = $5
            WHERE id_asignacion = $6
            RETURNING *
            `,
      [id_unidad, id_ubicacion, fecha_final, km_inicial, observaciones, id],
    );

    await client.query(
      `
            DELETE FROM asignacion_equipo
            WHERE id_asignacion = $1
            `,
      [id],
    );

    for (const id_activo of activosArray) {
      await client.query(
        `
                INSERT INTO asignacion_equipo (
                    id_asignacion,
                    id_activo
                )
                VALUES ($1, $2)
                `,
        [id, id_activo],
      );
    }

    await client.query(
      `
            DELETE FROM asignacion_personal
            WHERE id_asignacion = $1
            `,
      [id],
    );

    for (const persona of personalArray) {
      await client.query(
        `
                INSERT INTO asignacion_personal (
                    id_asignacion,
                    id_personal,
                    id_rol
                )
                VALUES ($1, $2, $3)
                `,
        [id, persona.id_personal, persona.id_rol],
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Asignación editada correctamente",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error al actualizar asignación",
    });
  } finally {
    client.release();
  }
});

//cambiar estado
app.put("/api/asignacion/:id/close", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
            UPDATE asignaciones
                SET activo = 'false',
                estatus = 'finalizado'
            WHERE id_asignacion = $1
            RETURNING *
            `,
      [id],
    );

    res.json({
      success: true,
      asignaciones: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error actualizando estatus asignacion",
    });
  }
});

//obtener datos historial
app.get("/api/historial", async (req, res) => {
  try {
    const result = await pool.query(
      `
            SELECT
                u.id_unidad,
                u.clave_unidad,
                u.tipo_unidad,
                u.activo,
                a.id_asignacion,
                a.fecha_inicio,
                a.fecha_final,
                a.km_inicial,

                MAX(a.km_inicial) AS km_actual,
                MAX(a.fecha_inicio) AS ultimo_servicio,

                CASE 
                    WHEN U.activo = true THEN 'Activo'
                    ELSE 'Inactivo'
                END AS estatus_unidad,

                COALESCE (
                    json_agg(
                        DISTINCT jsonb_build_object(
                            'id_personal', ap.id_personal,
                            'nombre_personal', p.nombre,
                            'id_rol', ap.id_rol
                        ) 
                    ) FILTER (WHERE ap.id_personal IS NOT NULL),
                    '[]'
                ) AS personal
            
            FROM unidades u

            LEFT JOIN asignaciones a
                ON u.id_unidad = a.id_unidad
            
            LEFT JOIN asignacion_personal ap
                ON a.id_asignacion = ap.id_asignacion  
            
            LEFT JOIN personal p
                ON ap.id_personal = p.id_personal

            GROUP BY 
                u.id_unidad,
                u.clave_unidad,
                u.tipo_unidad,
                u.activo,
                a.id_asignacion,
                a.fecha_inicio,
                a.fecha_final,
                a.km_inicial
            
            ORDER BY 
                u.id_unidad,
                a.fecha_inicio;
            `,
    );

    res.json({
      success: true,
      historial: result.rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error al obtener datos del historial",
    });
  }
});

//obtener datos para folio IMSS
app.get("/api/folio_imss", async (req, res) => {
  try {
    const result = await pool.query(
      `
            SELECT
                ts.clave,
                c.año,
                c.ultimo_numero
            FROM tipo_servicio ts
            INNER JOIN consecutivos c
                ON ts. id_tipo_servicio = c.id_tipo_servicio
            WHERE ts.id_tipo_servicio = 2
            `,
    );

    const solicitantesRes = await pool.query(
      `
            SELECT
                id_solicitante,
                nombre,
                contacto
            FROM solicitante_imss
            `,
    );

    res.json({
      success: true,
      datos_imss: result.rows,
      solicitantes: solicitantesRes.rows,
    });
  } catch (error) {
    console.error("Error al obtener los datos", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//Registrar solicitante
app.post("/api/solicitantes", async (req, res) => {
  const client = await pool.connect();

  try {
    const { nombre, contacto } = req.body;

    if (!nombre) {
      return res.status(400).json({
        success: false,
        message: "El nombre es obligatorio",
      });
    }

    const checkQuery =
      "SELECT id_solicitante FROM solicitante_imss WHERE LOWER(nombre) = LOWER($1)";
    const checkResult = await client.query(checkQuery, [nombre]);

    if (checkResult.rows.length > 0) {
      return res.status(409).json({
        success: false,
        advertencia: true,
        message: `El solicitante "${nombre}" ya se encuentra registrado.`,
      });
    }

    const solicitanteResutl = await client.query(
      `
            INSERT INTO solicitante_imss ( 
                nombre,
                contacto,
                activo
            )
            VALUES ($1, $2, true)
            `,
      [nombre, contacto],
    );

    res.status(201).json({
      success: true,
      message: "Solicitante registrado correctamente",
    });
  } catch (error) {
    console.error("Error al registrar solcitante:", error);

    (res,
      status(500).json({
        success: false,
        message: "Error al registrar solicitante",
        error: error.message,
      }));
  } finally {
    client.release();
  }
});

//Registro servicio Imss
app.post("/api/servicio", verifyToken, async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      //servicios
      folio,
      id_solicitante,
      id_servicio_prestado,
      observaciones,
      fecha_creacion,
      hora_creacion,
      nombre_receptor,
      contacto_receptor,
      codigo,

      //peciente
      nombre,
      fecha_nacimiento,
      edad,
      numero_seguridad,
      diagnostico,
      habitacion,

      //destinos
      hospital_origen,
      hospital_destino,
      observaciones_destinos,
    } = req.body;

    await client.query("BEGIN");

    const pacienteResult = await client.query(
      `
            INSERT INTO datos_paciente (
                nombre,
                fecha_nacimiento,
                edad,
                numero_seguridad,
                diagnostico,
                habitacion
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id_datos_paciente
            `,
      [
        nombre,
        fecha_nacimiento,
        edad,
        numero_seguridad,
        diagnostico,
        habitacion,
      ],
    );

    const id_datos_paciente = pacienteResult.rows[0].id_datos_paciente;

    const serviciosResult = await client.query(
      `
            INSERT INTO servicios (
                folio,
                id_tipo_servicio,
                id_solicitante,
                id_datos_paciente,
                id_servicio_prestado,
                estatus_servicio,
                observaciones,
                fecha_creacion,
                nombre_receptor,
                contacto_receptor,
                codigo
            )
            VALUES ($1, '2', $2, $3, $4, 'NUEVO', $5, $6, $7, $8, $9)
            RETURNING id_servicios, id_tipo_servicio
            `,
      [
        folio,
        id_solicitante,
        id_datos_paciente,
        id_servicio_prestado,
        observaciones,
        fecha_creacion,
        nombre_receptor,
        contacto_receptor,
        codigo,
      ],
    );

    const id_servicios = serviciosResult.rows[0].id_servicios;

    const id_tipo_servicio = serviciosResult.rows[0].id_tipo_servicio;

    const destinoResult = await client.query(
      `
            INSERT INTO servicio_destinos (
                id_servicio,
                hospital_origen,
                hospital_destino,
                observaciones
            )
            VALUES ($1, $2, $3, $4)
            `,
      [id_servicios, hospital_origen, hospital_destino, observaciones_destinos],
    );

    const tiemposResult = await client.query(
      `
            INSERT INTO servicio_tiempos (
                id_servicio,
                evento,
                hora
            )
            VALUES ($1, 'ACTIVACION', $2)
            `,
      [id_servicios, hora_creacion],
    );

    const consecutivosResult = await client.query(
      `
            UPDATE consecutivos
                SET ultimo_numero = ultimo_numero + 1
            WHERE id_tipo_servicio = $1
            `,
      [id_tipo_servicio],
    );

    const idUsuario = req.user?.id || null;

    const ip = req.ip;

    await client.query(
      `
            INSERT INTO audit_log (
                id_usuario,
                id_servicio,
                accion,
                modulo,
                descripcion,
                ip
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            `,
      [
        idUsuario,
        id_servicios,
        "CREACION",
        "SERVICIOS_IMSS",
        `Se creó el servicio ${folio}`,
        ip,
      ],
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Servicio registrado correctamente",
      id_servicios,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Error al registrar servicio:", error);

    res.status(500).json({
      success: false,
      message: "Error al registrar servicio",
      error: error.message,
    });
  } finally {
    client.release();
  }
});

//Obtener servicios generales
app.get("/api/serviciosGen", async (req, res) => {
  try {
    const query = `
            SELECT

                -- SERVICIO
                s.id_servicios,
                s.folio,
                s.id_tipo_servicio,
                s.estatus_servicio,
                s.fecha_creacion,
                s.fecha_cierre,
                s.nombre_receptor,
                s.contacto_receptor,
                s.observaciones AS observaciones_servicio,

                -- SERVICIO PRESTADO
                sp.nombre AS tipo_servicio,

                -- DESTINO IMSS
                sd.hospital_origen,
                sd.hospital_destino,
                sd.observaciones,

                -- DESTINO PRIV
                dv.origen,
                dv.destino,
                dv.observaciones AS observaciones_priv,                

                -- PACIENTE
                dp.nombre AS paciente_nombre,
                dp.diagnostico AS paciente_diagnostico,

                -- ASIGNACION
                a.id_asignacion,

                -- UNIDAD
                u.id_unidad,
                u.clave_unidad,

                -- OPERADOR
                MAX(
                    CASE
                        WHEN ro.nombre = 'OPERADOR'
                        THEN p.nombre
                    END
                ) AS operador,

                -- HORAS
                MAX(CASE WHEN st.evento = 'ACTIVACION'       THEN st.hora END) AS h_activacion,
                MAX(CASE WHEN st.evento = 'ASIGNACION'      THEN st.hora END) AS h_asignacion,
                MAX(CASE WHEN st.evento = 'SALIDA_BASE'      THEN st.hora END) AS h_sal_base,
                MAX(CASE WHEN st.evento = 'LLEGADA_ORIGEN'   THEN st.hora END) AS h_origen,
                MAX(CASE WHEN st.evento = 'INICIO_TRASLADO'  THEN st.hora END) AS h_inicio,
                MAX(CASE WHEN st.evento = 'LLEGADA_DESTINO'  THEN st.hora END) AS h_destino,
                MAX(CASE WHEN st.evento = 'REGRESO_ORIGEN'   THEN st.hora END) AS h_regreso,
                MAX(CASE WHEN st.evento = 'LLEGADA_REGRESO'  THEN st.hora END) AS h_lleg_regreso,
                MAX(CASE WHEN st.evento = 'LLEGADA_BASE'     THEN st.hora END) AS h_llegada,
                MAX(CASE WHEN st.evento = 'FIN_SERVICIO'       THEN st.hora END) AS h_final

            FROM servicios s

            LEFT JOIN servicio_prestado sp
                ON sp.id_servicio_prestado = s.id_servicio_prestado

            LEFT JOIN datos_paciente dp
                ON dp.id_datos_paciente = s.id_datos_paciente

            LEFT JOIN servicio_destinos sd
                ON sd.id_servicio = s.id_servicios
            
            LEFT JOIN datos_particulares dv
                ON dv.id_servicio = s.id_servicios
            
            LEFT JOIN asignaciones a
                ON a.id_asignacion = s.id_asignacion

            LEFT JOIN unidades u
                ON u.id_unidad = a.id_unidad

            LEFT JOIN asignacion_personal ap
                ON ap.id_asignacion = a.id_asignacion

            LEFT JOIN personal p
                ON p.id_personal = ap.id_personal

            LEFT JOIN roles_op ro
                ON ro.id_rol = ap.id_rol

            LEFT JOIN servicio_tiempos st
                ON st.id_servicio = s.id_servicios

            GROUP BY

                s.id_servicios,
                s.folio,
                s.id_tipo_servicio,
                s.fecha_creacion,
                s.fecha_cierre,
                s.nombre_receptor,
                s.contacto_receptor,
                s.estatus_servicio,
                s.observaciones,

                sp.nombre,

                sd.hospital_origen,
                sd.hospital_destino,
                sd.observaciones,

                
                dv.origen,
                dv.destino,
                dv.observaciones,

                dp.nombre,
                dp.diagnostico,

                a.id_asignacion,

                u.id_unidad,
                u.clave_unidad

            ORDER BY s.id_servicios DESC;
        `;

    const { rows } = await pool.query(query);

    res.json({
      success: true,
      serviciosGen: rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//Asignar unidad Imss servicio
app.put("/api/serviciosImss/:id", verifyToken, async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { id } = req.params;

    const { 
      id_asignacion, 
      medico, 
      observaciones,
      eliminar, 
      insertar,
      hora_asignacion
    } = req.body;

    const ImssResult = await client.query(
      `
            UPDATE servicios
            SET
                estatus_servicio = 'ASIGNADO',
                id_asignacion = $1,
                observaciones = CASE
                    WHEN $2::text IS NULL OR TRIM($2::text) = '' THEN observaciones
                    WHEN observaciones IS NULL OR TRIM(observaciones) = '' THEN $2::text
                    ELSE observaciones || ', ' || $2::text
                END
            WHERE id_servicios = $3
            `,
      [id_asignacion, observaciones, id],
    );

    for (const idActivo of eliminar) {
      await client.query(
        `
                DELETE FROM asignacion_equipo
                WHERE id_asignacion = $1
                    AND id_activo = $2
                `,
        [id_asignacion, idActivo],
      );
    }

    for (const idActivo of insertar) {
      await client.query(
        `
                INSERT INTO asignacion_equipo (
                    id_asignacion,
                    id_activo    
                )
                VALUES ($1, $2)
                `,
        [id_asignacion, idActivo],
      );
    }

    const medicoExistente = await client.query(
      `
            SELECT id_asignacion_personal
            FROM asignacion_personal
            WHERE id_asignacion = $1
                AND id_rol = 3 
            `,
      [id_asignacion],
    );

    if (medicoExistente.rowCount > 0) {
      await client.query(
        `
                UPDATE asignacion_personal
                SET id_personal = $1
                WHERE id_asignacion = $2
                    AND id_rol = 3
                `,
        [medico, id_asignacion],
      );
    } else {
      await client.query(
        `
                INSERT INTO asignacion_personal
                (
                    id_asignacion,
                    id_personal,
                    id_rol
                )
                VALUES ($1, $2, 3)
                `,
        [id_asignacion, medico],
      );
    }

    const idUsuario = req.user?.id || null;

    const ip = req.ip;

    await client.query(
      `
            INSERT INTO audit_log (
                id_usuario,
                id_servicio,
                accion,
                modulo,
                descripcion,
                ip
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            `,
      [
        idUsuario,
        id,
        "ASIGNACION",
        "SEGUIMIENTO_IMSS",
        `Se asigno la unidad de la asignacion ${id_asignacion}`,
        ip,
      ],
    );

    await client.query(
      `
          INSERT INTO servicio_tiempos (
            id_servicio,
            evento,
            hora
          )
          VALUES ($1, 'ASIGNACION', $2)
      `,
      [
        id,
        hora_asignacion
      ],
    );

    await customElements.query(
      `
        UPDATE asignaciones
        SET estatus = $1
        WHERE id_asignacion =$2
      `,
      ["en_servicio", id_asignacion]
    )

    await client.query("COMMIT");

    res.status(200).json({
      success: true,
      message: "Asignacion de unidad correcta en servicio",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error al asignar unidad",
    });
  } finally {
    client.release();
  }
});

//Insertar tiempos imss
app.post(
  "/api/serviciosImss/guardar-tiempos/:id",
  verifyToken,
  async (req, res) => {
    const client = await pool.connect();

    try {
      const { id } = req.params;

      const { id_asignacion, tiempos } = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: "El id del servicio es requerido",
        });
      }

      if (!id_asignacion) {
        return res.status(400).json({
          success: false,
          message: "El id_asignacion es requerido",
        });
      }

      if (!tiempos || typeof tiempos !== "object") {
        return res.status(400).json({
          success: false,
          message: "Los tiempos son requeridos",
        });
      }

      const ordenEventos = [
        "ACTIVACION",
        "ASIGNACION",
        "SALIDA_BASE",
        "LLEGADA_ORIGEN",
        "INICIO_TRASLADO",
        "LLEGADA_DESTINO",
        "REGRESO_ORIGEN",
        "LLEGADA_REGRESO",
        "LLEGADA_BASE",
        "FIN_SERVICIO",
      ];

      const estados = {
        ACTIVACION: {
          servicio: "ACTIVADO",
          asignacion: "activa",
        },
        
        ASIGNACION: {
          servicio: "ASIGNADO",
          asignacion: "en_servicio",
        },

        SALIDA_BASE: {
          servicio: "EN_CAMINO",
          asignacion: "en_servicio",
        },

        LLEGADA_ORIGEN: {
          servicio: "EN_SITIO",
          asignacion: "en_servicio",
        },

        INICIO_TRASLADO: {
          servicio: "EN_TRASLADO",
          asignacion: "en_servicio",
        },

        LLEGADA_DESTINO: {
          servicio: "EN_DESTINO",
          asignacion: "en_servicio",
        },

        REGRESO_ORIGEN: {
          servicio: "EN_TRASLADO",
          asignacion: "en_servicio",
        },

        LLEGADA_REGRESO: {
          servicio: "EN_SITIO",
          asignacion: "en_servicio",
        },

        LLEGADA_BASE: {
          servicio: "EN_BASE",
          asignacion: "en_servicio",
        },

        FIN_SERVICIO: {
          servicio: "FINALIZADO",
          asignacion: "activa",
        },
      };

      let ultimoEvento = null;

      for (const evento of ordenEventos) {
        const hora = tiempos[evento];

        if (hora !== null && hora !== undefined && hora !== "") {
          ultimoEvento = evento;
        }
      }

      if (!ultimoEvento) {
        return res.status(400).json({
          success: false,
          message: "No existe ningun tiempo registrado",
        });
      }

      const estadoActual = estados[ultimoEvento];

      await client.query("BEGIN");

      const servicioExiste = await client.query(
        `
            SELECT id_servicios
            FROM servicios
            WHERE id_servicios = $1
            FOR UPDATE
            `,
        [id],
      );

      if (servicioExiste.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          success: false,
          message: "El servicio no existe",
        });
      }

      const idUsuario = req.user?.id || null;

      const ip = req.ip;

      for (const evento of ordenEventos) {
        const hora = tiempos[evento];

        if (hora === null || hora === undefined || hora === "") {
          continue;
        }

        const tiempoExistente = await client.query(
          `
                SELECT id_tiempos
                FROM servicio_tiempos
                WHERE id_servicio = $1
                    AND evento = $2
                LIMIT 1
                `,
          [id, evento],
        );

        if (tiempoExistente.rows.length > 0) {
          const idTiempo = tiempoExistente.rows[0].id_tiempos;

          const resultadoUpdate = await client.query(
            `
                    UPDATE servicio_tiempos
                    SET hora = $1::time
                    WHERE id_tiempos = $2
                        AND hora IS DISTINCT FROM $1::time
                    RETURNING id_tiempos, hora
                    `,
            [hora, idTiempo],
          );

          if (resultadoUpdate.rows.length > 0) {
            const nuevaHora = resultadoUpdate.rows[0].hora;

            await client.query(
              `
                        INSERT INTO audit_log (
                            id_usuario,
                            id_servicio,
                            accion,
                            modulo,
                            descripcion,
                            ip
                        )
                        VALUES ($1, $2, $3, $4, $5, $6)
                        `,
              [
                idUsuario,
                id,
                evento,
                "SEGUIMIENTO_IMSS",
                `ACTUALIZACION: ${evento} a las ${nuevaHora}`,
                ip,
              ],
            );
          }
        } else {
          const resultadoInsert = await client.query(
            `
                    INSERT INTO servicio_tiempos (
                        id_servicio,
                        evento,
                        hora
                    )
                    VALUES ($1, $2, $3::time)
                    RETURNING id_tiempos, hora
                    `,
            [id, evento, hora],
          );

          const nuevaHora = resultadoInsert.rows[0].hora;

          await client.query(
            `
                    INSERT INTO audit_log (
                        id_usuario,
                        id_servicio,
                        accion,
                        modulo,
                        descripcion,
                        ip
                    )
                    VALUES ($1, $2, $3, $4, $5, $6)
                    `,
            [
              idUsuario,
              id,
              evento,
              "SEGUIMIENTO_IMSS",
              `REGISTRO: ${evento} a las ${nuevaHora}`,
              ip,
            ],
          );
        }
      }

      if (ultimoEvento === "FIN_SERVICIO") {
        const horaFinalizacion = tiempos.FIN_SERVICIO;

        await client.query(
          `
                UPDATE servicios
                SET 
                    estatus_servicio = $1,
                    fecha_cierre = CURRENT_DATE + $2::time
                WHERE id_servicios = $3
                `,
          [estadoActual.servicio, horaFinalizacion, id],
        );
      } else {
        await client.query(
          `
                UPDATE servicios
                SET estatus_servicio = $1
                WHERE id_servicios = $2
                `,
          [estadoActual.servicio, id],
        );
      }

      await client.query(
        `
            UPDATE asignaciones
            SET estatus = $1
            WHERE id_asignacion = $2
            `,
        [estadoActual.asignacion, id_asignacion],
      );

      await client.query("COMMIT");

      res.json({
        success: true,
        message: "Tiempos y estados actualizados correctamente",

        id_servicios: id,
        id_asignacion: id_asignacion,

        ultimo_evento: ultimoEvento,

        estatus_servicio: estadoActual.servicio,

        estatus_asignacion: estadoActual.asignacion,
      });
    } catch (error) {
      await client.query("ROLLBACK");

      console.error("Error al guardar tiempos del servicio", error);

      res.status(500).json({
        success: false,
        message: "Error al guardar los tiempos del servicio",
        error: error.message,
      });
    } finally {
      client.release();
    }
  },
);

//Modificar servicio IMSS
app.put("/api/serviciosImss/modificar/:id", verifyToken, async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;

    const {
      id_asignacion,
      hospital_origen,
      hospital_destino,
      prioridad,
      tipo_traslado,
      tiempos,
      motivo,
    } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "El id del servicio es requerido",
      });
    }

    if (!id_asignacion) {
      return res.status(400).json({
        success: false,
        message: "El id_asignacion es requerido",
      });
    }

    if (!hospital_origen || !hospital_destino) {
      return res.status(400).json({
        success: false,
        message: "El hospital de origen y destino son requeridos",
      });
    }

    if (!tiempos || typeof tiempos !== "object") {
      return res.status(400).json({
        success: false,
        message: "Los tiempos son requeridos",
      });
    }

    if (!motivo || !motivo.trim()) {
      return res.status(400).json({
        success: false,
        message: "El motivo de modificación es requerido",
      });
    }

    const ordenEventos = [
      "ACTIVACION",
      "ASIGNACION",
      "SALIDA_BASE",
      "LLEGADA_ORIGEN",
      "INICIO_TRASLADO",
      "LLEGADA_DESTINO",
      "REGRESO_ORIGEN",
      "LLEGADA_REGRESO",
      "LLEGADA_BASE",
      "FIN_SERVICIO",
    ];

    const estados = {
      ACTIVACION: {
        servicio: "ACTIVADO",
        asignacion: "activa",
      },

      ASIGNACION: {
        servicio: "ASIGNADO",
        asignacion: "en_servicio",
      },

      SALIDA_BASE: {
        servicio: "EN_CAMINO",
        asignacion: "en_servicio",
      },

      LLEGADA_ORIGEN: {
        servicio: "EN_SITIO",
        asignacion: "en_servicio",
      },

      INICIO_TRASLADO: {
        servicio: "EN_TRASLADO",
        asignacion: "en_servicio",
      },

      LLEGADA_DESTINO: {
        servicio: "EN_DESTINO",
        asignacion: "en_servicio",
      },

      REGRESO_ORIGEN: {
        servicio: "EN_TRASLADO",
        asignacion: "en_servicio",
      },

      LLEGADA_REGRESO: {
        servicio: "EN_SITIO",
        asignacion: "en_servicio",
      },

      LLEGADA_BASE: {
        servicio: "EN_BASE",
        asignacion: "en_servicio",
      },

      FIN_SERVICIO: {
        servicio: "FINALIZADO",
        asignacion: "activa",
      },
    };

    await client.query("BEGIN");

    const servicioResult = await client.query(
      `
            SELECT
                s.id_servicios,
                s.id_asignacion,
                s.estatus_servicio,

                sd.id_servicio_destino,
                sd.hospital_origen,
                sd.hospital_destino,
                sd.observaciones,

                TRIM (
                     (regexp_match(
                        sd.observaciones,
                        'Tipo de traslado:\\s*([^,]+)'
                     ))[1]
                ) AS tipo_traslado,

                TRIM (
                     (regexp_match(
                        sd.observaciones,
                        'Prioridad:\\s*(,*)$'
                     ))[1]
                ) AS prioridad

            FROM servicios s

            LEFT JOIN servicio_destinos sd
                ON s.id_servicios = sd.id_servicio

            WHERE s.id_servicios = $1

            FOR UPDATE OF s
            `,
      [id],
    );

    if (servicioResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "El servicio no existe",
      });
    }

    const servicioActual = servicioResult.rows[0];

    const cambios = [];

    const asignacionAnterior = servicioActual.id_asignacion;

    const hospitalOrigenAnterior = servicioActual.hospital_origen;

    const hospitalDestinoAnterior = servicioActual.hospital_destino;

    const tipoTrasladoAnterior = servicioActual.tipo_traslado;

    const prioridadAnterior = servicioActual.prioridad;

    const tipoTrasladoNuevo = tipo_traslado?.trim() || tipoTrasladoAnterior;

    const prioridadNueva = prioridad?.trim() || prioridadAnterior;

    if (Number(asignacionAnterior) !== Number(id_asignacion)) {
      cambios.push({
        campo: "ASIGNACION",
        antrior: asignacionAnterior,
        nuevo: id_asignacion,
      });
    }

    if (
      String(hospitalOrigenAnterior ?? "").trim() !==
      String(hospital_origen ?? "").trim()
    ) {
      cambios.push({
        campo: "HOSPITAL_ORIGEN",
        anterior: hospitalOrigenAnterior,
        nuevo: hospital_origen,
      });
    }

    if (
      String(hospitalDestinoAnterior ?? "").trim() !==
      String(hospital_destino ?? "").trim()
    ) {
      cambios.push({
        campo: "HOSPITAL_DESTINO",
        anterior: hospitalDestinoAnterior,
        nuevo: hospital_destino,
      });
    }

    if (
      String(prioridadAnterior ?? "").trim() !== String(prioridad ?? "").trim()
    ) {
      cambios.push({
        campo: "PRIORIDAD",
        anterior: prioridadAnterior,
        nuevo: prioridadNueva,
      });
    }

    if (
      String(tipoTrasladoAnterior ?? "").trim() !==
      String(tipo_traslado ?? "").trim()
    ) {
      cambios.push({
        campo: "TIPO_TRASLADO",
        anterior: tipoTrasladoAnterior,
        nuevo: tipoTrasladoNuevo,
      });
    }

    const nuevaAsignacionResult = await client.query(
      `
            SELECT
                id_asignacion,
                estatus
            FROM asignaciones 
            WHERE id_asignacion = $1
            FOR UPDATE
            `,
      [id_asignacion],
    );

    if (nuevaAsignacionResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "La asignación seleccionada no existe",
      });
    }

    for (const evento of ordenEventos) {
      const hora = tiempos[evento];

      if (hora !== null && hora !== undefined && hora !== "") {
        const tiempoExistente = await client.query(
          `
                    SELECT
                        id_tiempos,
                        hora
                    FROM servicio_tiempos
                    WHERE id_servicio = $1
                        AND evento = $2
                    LIMIT 1
                    `,
          [id, evento],
        );

        if (tiempoExistente.rows.length > 0) {
          const registro = tiempoExistente.rows[0];

          const resultadoUpdate = await client.query(
            `
                        UPDATE servicio_tiempos
                        SET hora = $1::time
                        WHERE id_tiempos = $2
                            AND hora IS DISTINCT FROM $1::time
                        RETURNING hora
                        `,
            [hora, registro.id_tiempos],
          );

          if (resultadoUpdate.rows.length > 0) {
            cambios.push({
              campo: evento,
              anterior: registro.hora,
              nuevo: resultadoUpdate.rows[0].hora,
            });
          }
        } else {
          const resultadoInsert = await client.query(
            `
                        INSERT INTO servicio_tiempos (
                            id_servicio,
                            evento,
                            hora
                        )
                        VALUES ($1, $2, $3::time)
                        RETURNING hora
                        `,
            [id, evento, hora],
          );

          cambios.push({
            campo: evento,
            anterior: null,
            nuevo: resultadoInsert.rows[0].hora,
          });
        }
      } else {
        const tiempoEliminado = await client.query(
          `
                    DELETE FROM servicio_tiempos
                    WHERE id_servicio = $1
                        AND evento = $2
                    RETURNING hora
                    `,
          [id, evento],
        );

        if (tiempoEliminado.rows.length > 0) {
          cambios.push({
            campo: evento,
            anterior: tiempoEliminado.rows[0].hora,
            nuevo: null,
          });
        }
      }
    }

    const ultimoEventoResult = await client.query(
      `
            SELECT evento 
            FROM servicio_tiempos
            WHERE id_servicio = $1
            ORDER BY array_position (
                ARRAY[
                    'ACTIVACION',
                    'SALIDA_BASE',
                    'LLEGADA_ORIGEN',
                    'INICIO_TRASLADO',
                    'LLEGADA_DESTINO',
                    'REGRESO_ORIGEN',
                    'LLEGADA_REGRESO',
                    'LLEGADA_BASE',
                    'FIN_SERVICIO'
                ],
                evento
            ) DESC
            LIMIT 1
            `,
      [id],
    );

    if (ultimoEventoResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "El servicio debe tener al menos un tiempo registrado",
      });
    }

    const ultimoEvento = ultimoEventoResult.rows[0].evento;

    const estadoActual = estados[ultimoEvento];

    if (!estadoActual) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: `No existe un estado configurado para el evento ${ultimoEvento}`,
      });
    }

    await client.query(
      `
            UPDATE servicios
            SET 
                id_asignacion = $1,
                estatus_servicio = $2
            WHERE id_servicios = $3
            `,
      [id_asignacion, estadoActual.servicio, id],
    );

    const destinoExiste = await client.query(
      `
            SELECT id_servicio_destino
            FROM servicio_destinos
            WHERE id_servicio = $1
            FOR UPDATE
            `,
      [id],
    );

    const nuevasObservaciones = `Tipo de traslado: ${tipoTrasladoNuevo}, Prioridad: ${prioridadNueva}`;

    if (destinoExiste.rows.length > 0) {
      await client.query(
        `
                UPDATE servicio_destinos
                SET
                    hospital_origen = $1,
                    hospital_destino = $2,
                    observaciones = $3
                WHERE id_servicio = $4
                `,
        [hospital_origen, hospital_destino, nuevasObservaciones, id],
      );
    } else {
      await client.query(
        `
                INSERT INTO servicio_destinos (
                    id_servicio,
                    hospital_origen,
                    hospital_destino,
                    observaciones
                )
                VALUES ($1, $2, $3, $4)
                `,
        [id, hospital_origen, hospital_destino, nuevasObservaciones],
      );
    }

    if (
      asignacionAnterior &&
      Number(asignacionAnterior) !== Number(id_asignacion)
    ) {
      await client.query(
        `
                UPDATE asignaciones
                SET estatus = 'activa'
                WHERE id_asignacion = $1
                `,
        [asignacionAnterior],
      );
    }

    await client.query(
      `
            UPDATE asignaciones
            SET estatus = $1
            WHERE id_asignacion = $2
            `,
      [estadoActual.asignacion, id_asignacion],
    );

    const idUsuario = req.user.id;
    const ip = req.ip;

    if (cambios.length > 0) {
      const descripcionCambios = cambios
        .map((cambio) => {
          const anterior =
            cambio.anetrior === null || cambio.anterior === undefined
              ? "SIN REGISTRO"
              : cambio.anterior;

          const nuevo =
            cambio.nuevo === null || cambio.nuevo === undefined
              ? "ElIMINADO"
              : cambio.nuevo;

          return `${cambio.campo}: ${anterior} -> ${nuevo}`;
        })
        .join(" | ");

      await client.query(
        `
                INSERT INTO audit_log (
                    id_usuario,
                    id_servicio,
                    accion,
                    modulo,
                    descripcion,
                    ip
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                `,
        [
          idUsuario,
          id,
          "MODIFICACION",
          "SEGUIMIENTO_IMSS",
          `${motivo.trim()} | ${descripcionCambios}`,
          ip,
        ],
      );
    }

    await client.query("COMMIT");

    res.status(200).json({
      success: true,
      message: "Servicio modificado correctamente",

      id_servicios: id,

      id_asignacion_anterior: servicioActual.id_asignacion,

      id_asignacion_nueva: id_asignacion,

      ultimo_evento: ultimoEvento,

      estatus_servicio: estadoActual.servicio,

      estatus_asignacion: estadoActual.asignacion,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Error al modificar servicio IMSS: ", error);

    res.status(500).json({
      success: false,
      message: "Error al modificar el servicio",
      error: error.message,
    });
  } finally {
    client.release();
  }
});

//Obtener audi_log Imss
app.get("/api/audit_log_imss/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `
            SELECT *
            FROM audit_log
            WHERE id_servicio = $1
            ORDER BY id_auditoria ASC
            `,
      [id],
    );

    res.json({
      success: true,
      auditoria: result.rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error al obtener auditoria",
    });
  }
});

//Cancelar servicio IMSS
app.put("/api/serviciosImss/cancelacion/:id", verifyToken, async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { id } = req.params;

    const { motivo, hora, fecha_cierre } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "El id del servicio es necesario",
      });
    }

    if (!motivo) {
      return res.status(400).json({
        success: false,
        message: "El motivo es necesario",
      });
    }

    if (!hora) {
      return res.status(400).json({
        success: false,
        message: "La hora es ncesaria",
      });
    }

    const servicioExiste = await client.query(
      `
                SELECT id_servicios
                FROM servicios
                WHERE id_servicios = $1
                FOR UPDATE
                `,
      [id],
    );

    if (servicioExiste.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "El servicio no existe",
      });
    }

    const resultadoServicios = await client.query(
      `
                UPDATE servicios
                SET 
                    estatus_servicio = $1,
                    fecha_cierre = $2
                WHERE id_servicios = $3
                RETURNING id_asignacion, folio
                `,
      ["CANCELADO", fecha_cierre, id],
    );

    const id_asignacion = resultadoServicios.rows[0].id_asignacion;

    const folio = resultadoServicios.rows[0].folio;

    await client.query(
      `
                UPDATE asignaciones
                SET estatus = $1
                WHERE id_asignacion = $2
                `,
      ["activa", id_asignacion],
    );

    await client.query(
      `
                INSERT INTO servicio_tiempos (
                    id_servicio,
                    evento,
                    hora
                )
                VALUES ($1, $2, $3)
                `,
      [id, "CANCELACION", hora],
    );

    const idUsuario = req.user?.id;

    const ip = req.ip;

    await client.query(
      `
                INSERT INTO audit_log (
                    id_usuario,
                    id_servicio,
                    accion,
                    modulo,
                    descripcion,
                    ip
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                `,
      [
        idUsuario,
        id,
        "CANCELACION",
        "SERVICIOS_IMSS",
        `Se cancelo el servicio ${folio}, Motivo: ${motivo.trim()}`,
        ip,
      ],
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Servicio cancelado correctamente",
      id,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Error al cancelar el servicio:", error);

    res.status(500).json({
      success: false,
      message: "Error al cancelar servicio",
      error: error.message,
    });
  } finally {
    client.release();
  }
});

//Finalizar servicio Imss
app.put("/api/servicioImss/finalizacion/:id", verifyToken, async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { id } = req.params;

    const { motivo, hora, fecha_cierre } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "El id del servicio es necesario",
      });
    }

    if (!motivo) {
      return res.status(400).json({
        success: false,
        message: "La hora es necesaria",
      });
    }

    const servicioExiste = await client.query(
      `
                SELECT id_servicios
                FROM servicios
                WHERE id_servicios = $1
                FOR UPDATE
                `,
      [id],
    );

    if (servicioExiste.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "El servicio no existe",
      });
    }

    const resultadoServicios = await client.query(
      `
                UPDATE servicios
                SET
                    estatus_servicio = $1,
                    fecha_cierre $2
                WHERE id_servicios = $3
                RETURNING id_asignacion, folio
                `,
      ["FINALIZADO", fecha_cierre, id],
    );

    const id_asignacion = resultadoServicios.rows[0].id_asignacion;

    const folio = resultadoServicios.rows[0].foilio;

    await client.query(
      `
                UPDATE asignaciones
                SET estatus = $1
                WHERE id_asignacion = $2
                `,
      ["activa", id_asignacion],
    );

    await client.query(
      `
                INSERT INTO servicio_tiempos (
                    id_servicio,
                    evento,
                    hora
                )
                VALUES ($1, $2, $3)
                `,
      [id, "FINALIZACION", hora],
    );

    const idUsuario = req.user?.id;

    const ip = req.ip;

    await client.query(
      `
                INSERT INTO audit_log (
                    id_usuario,
                    id_servicio,
                    accion,
                    modulo.
                    descripcion,
                    ip
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                `,
      [
        idUsuario,
        id,
        "FINALIZACION",
        "SERVICIOS_IMSS",
        `Se finalizo el servicio ${folio}, Motivo: ${motivo.trim()}`,
        ip,
      ],
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Servicio finalizado correctamente",
      id,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Error al finalizar el servicio:", error);

    res.status(500).json({
      success: false,
      message: "Error al finalizar servicio",
      error: error.message,
    });
  } finally {
    client.release();
  }
});

//obtener folio privados
app.get("/api/folio_privados", async (req, res) => {
  try {
    const result = await pool.query(
      `
            SELECT
                ts.clave,
                c.año,
                c.ultimo_numero
            FROM tipo_servicio ts
            INNER JOIN consecutivos c
                ON ts.id_tipo_servicio = c.id_tipo_servicio
            WHERE ts.id_tipo_servicio = 1
            `,
    );

    res.json({
      success: true,
      datos_priv: result.rows,
    });
  } catch (error) {
    console.error("Error al obtener los datos", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//obtener Folios cotizacion
app.get("/api/folio_cotizacion", async (req, res) => {
  try {
    const añoactual = new Date().getFullYear();

    const patron = `COT-${añoactual}-%`;

    const result = await pool.query(
      `
            SELECT folio_cotizacion
            FROM cotizaciones_priv
            WHERE folio_cotizacion LIKE $1
            ORDER BY id_cotizacion DESC
            LIMIT 1;
            `,
      [patron],
    );

    res.json({
      success: true,
      folio_cot: result.rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Error obteniendo folios cotizacion",
    });
  }
});

//Guardar cotizacion
app.post("/api/cotizaciones", verifyToken, async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const {
      folio_cotizacion,
      fecha_cotizacion,
      nombre_sol,
      contacto_sol,
      id_servicio_prestado,
      tipo_traslado,
      origen,
      destino,
      med_honorario,
      padecimiento,
      requisitos,
      observaciones,
    } = req.body;

    const cotizacionResult = await client.query(
      `
            INSERT INTO cotizaciones_priv (
                folio_cotizacion,
                fecha_cotizacion,
                nombre_sol,
                contacto_sol,
                id_servicio_prestado,
                tipo_traslado,
                origen,
                destino,
                med_honorario,
                padecimiento,
                requisitos,
                observaciones
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, 
                $8, $9, $10, $11, $12)
            `,
      [
        folio_cotizacion,
        fecha_cotizacion,
        nombre_sol,
        contacto_sol,
        id_servicio_prestado,
        tipo_traslado,
        origen,
        destino,
        med_honorario,
        padecimiento,
        requisitos,
        observaciones,
      ],
    );

    const idUsuario = req.user?.id;

    const ip = req.ip;

    await client.query(
      `
            INSERT INTO audit_log_general (
                id_usuario,
                accion,
                modulo,
                descripcion,
                ip
            )
            VALUES ($1, $2, $3, $4, $5)
            `,
      [
        idUsuario,
        "CREACION",
        "COTIZACIONES_PRIVADOS",
        `Se creo la cotizacion ${folio_cotizacion}`,
        ip,
      ],
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Cotizacion registrada correctamente",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Error al registrar cotizacion:", error);

    res.status(500).json({
      success: false,
      message: "Error al registrar cotizacion",
      error: error.message,
    });
  } finally {
    client.release();
  }
});

//obtener cotizacion
app.get("/api/datos_cotizaciones", async (req, res) => {
  try {
    const result = await pool.query(
      `
            SELECT
                c.id_cotizacion,
                c.folio_cotizacion,
                c.fecha_cotizacion,
                c.nombre_sol,
                c.contacto_sol,
                c.id_servicio_prestado,
                c.tipo_traslado,
                c.origen,
                c.destino,
                c.med_honorario,
                c.padecimiento,
                c.requisitos,
                c.observaciones,                
                sp.nombre as nombre_servicio
            FROM cotizaciones_priv c

            LEFT JOIN servicio_prestado sp
                ON c.id_servicio_prestado = sp.id_servicio_prestado

            `,
    );

    res.json({
      success: true,
      datos_cotizacion: result.rows,
    });
  } catch (error) {
    console.error("Error al obtener los datos", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

//Registrar servicios privados
app.post("/api/servicioPrivado", verifyToken, async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      //solicitante
      nombre_solicitante,
      contacto_sol,

      //asignacion
      personal_asig,

      //Servicios
      folio,
      id_servicio_prestado,
      id_asignacion,
      observaciones,
      fecha_creacion,
      hora_creacion,
      hora_asignacion,

      //paciente
      nombre,
      fecha_nacimiento,
      edad,
      diagnostico,
      habitacion,

      //destinos
      costo,
      tiempo_respuesta,
      lugar_origen,
      lugar_destino,
      observaciones_destinos,
    } = req.body;

    await client.query("BEGIN");

    const solicitanteResult = await client.query(
      `
                INSERT INTO solicitante_privados (
                    nombre,
                    contacto
                )
                VALUES ($1, $2)
                RETURNING id_solicitante
                `,
      [nombre_solicitante, contacto_sol],
    );

    const personalNuevo = Array.isArray(personal_asig)
      ? personal_asig.map((persona) => ({
          id_personal: Number(persona.id_personal),
          id_rol: Number(persona.id_rol),
        }))
      : [];

    const personalActualResult = await client.query(
      `
                SELECT id_personal, id_rol
                FROM asignacion_personal
                WHERE id_asignacion = $1
                ORDER BY id_personal, id_rol
                `,
      [id_asignacion],
    );

    const personalActual = personalActualResult.rows.map((persona) => ({
      id_personal: Number(persona.id_personal),
      id_rol: Number(persona.id_rol),
    }));

    const actualOrdenado = [...personalActual].sort(
      (a, b) => a.id_personal - b.id_personal || a.id_rol - b.id_rol,
    );
    const nuevoOrdenado = [...personalNuevo].sort(
      (a, b) => a.id_personal - b.id_personal || a.id_rol - b.id_rol,
    );

    const huboCambio =
      actualOrdenado.length !== nuevoOrdenado.length ||
      actualOrdenado.some(
        (persona, index) =>
          persona.id_personal !== nuevoOrdenado[index].id_personal ||
          persona.id_rol !== nuevoOrdenado[index].id_rol,
      );

    let cambioPersonal = false;

    if (huboCambio) {
      cambioPersonal = true;

      await client.query(
        `
                    DELETE FROM asignacion_personal
                    WHERE id_asignacion = $1
                    `,
        [id_asignacion],
      );

      for (const persona of nuevoOrdenado) {
        await client.query(
          `
                        INSERT INTO asignacion_personal (
                            id_asignacion,
                            id_personal,
                            id_rol
                        )
                        VALUES ($1, $2, $3)
                        `,
          [id_asignacion, persona.id_personal, persona.id_rol],
        );
      }
    }

    const id_solicitante = solicitanteResult.rows[0].id_solicitante;

    const pacienteResult = await client.query(
      `
                INSERT INTO datos_paciente (
                    nombre,
                    fecha_nacimiento,
                    edad,
                    diagnostico,
                    habitacion
                )
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id_datos_paciente
                `,
      [nombre, fecha_nacimiento, edad, diagnostico, habitacion],
    );

    const id_datos_paciente = pacienteResult.rows[0].id_datos_paciente;

    const serviciosResult = await client.query(
      `
                INSERT INTO servicios (
                    folio,
                    id_tipo_servicio,
                    id_solicitante,
                    id_datos_paciente,
                    id_servicio_prestado,
                    estatus_servicio,
                    id_asignacion,
                    observaciones,
                    fecha_creacion
                )
                VALUES ($1, '1', $2, $3, $4, 'ASIGNADO', $5, $6, $7)
                RETURNING id_servicios, id_tipo_servicio
                `,
      [
        folio,
        id_solicitante,
        id_datos_paciente,
        id_servicio_prestado,
        id_asignacion,
        observaciones,
        fecha_creacion,
      ],
    );

    const id_servicios = serviciosResult.rows[0].id_servicios;

    const id_tipo_servicio = serviciosResult.rows[0].id_tipo_servicio;

    const destinoResult = await client.query(
      `
                INSERT INTO datos_particulares (
                    id_servicio,
                    costo,
                    origen,
                    destino,
                    observaciones,
                    tiempo_respuesta
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                `,
      [
        id_servicios,
        costo,
        lugar_origen,
        lugar_destino,
        observaciones_destinos,
        tiempo_respuesta,
      ],
    );

    const tiemposResult = await client.query(
      `
                INSERT INTO servicio_tiempos (
                    id_servicio,
                    evento,
                    hora
                )
                VALUES ($1, 'ACTIVACION', $2)
                `,
      [id_servicios, hora_creacion],
    );

    await client.query(
      `
          INSERT INTO servicio_tiempos (
            id_servicio,
            evento,
            hora
          )
          VALUES ($1, 'ASIGNACION', $2)
      `,
      [
        id_servicios,
        hora_asignacion
      ]
    )

    const consecutivosResult = await client.query(
      `
                UPDATE consecutivos
                    SET ultimo_numero = ultimo_numero + 1
                WHERE id_tipo_servicio = $1
                `,
      [id_tipo_servicio],
    );

    await client.query(
      `
                UPDATE asignaciones
                SET estatus = $1
                WHERE id_asignacion = $2
                `,
      ["en_servicio", id_asignacion],
    );

    const idUsuario = req.user?.id || null;

    const ip = req.ip;

    await client.query(
      `
                INSERT INTO audit_log (
                    id_usuario,
                    id_servicio,
                    accion,
                    modulo,
                    descripcion,
                    ip
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                `,
      [
        idUsuario,
        id_servicios,
        "CREACION",
        "SERVICIOS_PRIVADOS",
        `Se creo el servicio ${folio}`,
        ip,
      ],
    );

    await client.query(
      `
                INSERT INTO audit_log (
                    id_usuario,
                    id_servicio,
                    accion,
                    modulo,
                    descripcion,
                    ip
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                `,
      [
        idUsuario,
        id_servicios,
        "ASIGNACION",
        "SERVICIOS_PRIVADOS",
        `Se asigno la undad de la asignacion ${id_asignacion}`,
        ip,
      ],
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Servicio privado registrado correctamente",
      id_servicios,
      cambio_personal: cambioPersonal,
      personal_anterior: actualOrdenado,
      personal_nuevo: nuevoOrdenado,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Error al registrar servici:", error);

    res.status(500).json({
      success: false,
      message: "Error al registrar servicio",
      error: error.message,
    });
  } finally {
    client.release();
  }
});

//Guardar tiempos Privados
app.post(
  "/api/serviciosPrivados/guardar_tiempos/:id",
  verifyToken,
  async (req, res) => {
    const client = await pool.connect();

    try {
      const { id } = req.params;

      const { id_asignacion, tiempos } = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: "el id del servicio es requerido",
        });
      }

      if (!id_asignacion) {
        return res.status(400).json({
          success: false,
          message: "El id asignacion es requerido",
        });
      }

      if (!tiempos || typeof tiempos !== "object") {
        return res.status(400).json({
          success: false,
          message: "Los tiempos son requeridos",
        });
      }

      const ordenEventos = [
        "ACTIVACION",
        "ASIGNACION",
        "SALIDA_BASE",
        "LLEGADA_ORIGEN",
        "INICIO_TRASLADO",
        "LLEGADA_DESTINO",
        "REGRESO_ORIGEN",
        "LLEGADA_REGRESO",
        "LLEGADA_BASE",
        "FIN_SERVICIO",
      ];

      const estados = {
        ACTIVACION: {
          servicio: "ACTIVADO",
          asignacion: "activa",
        },

        ASIGNACION: {
          servicio: "ASIGNADO",
          asignacion: "en_servicio",
        },

        SALIDA_BASE: {
          servicio: "EN_CAMINO",
          asignacion: "en_servicio",
        },

        LLEGADA_ORIGEN: {
          servicio: "EN_SITIO",
          asignacion: "en_servicio",
        },

        INICIO_TRASLADO: {
          servicio: "EN_TRASLADO",
          asignacion: "en_servicio",
        },

        LLEGADA_DESTINO: {
          servicio: "EN_DESTINO",
          asignacion: "en_servicio",
        },

        REGRESO_ORIGEN: {
          servicio: "EN_TRASLADO",
          asignacion: "en_servicio",
        },

        LLEGADA_REGRESO: {
          servicio: "EN_SITIO",
          asignacion: "en_servicio",
        },

        LLEGADA_BASE: {
          servicio: "EN_BASE",
          asignacion: "en_servicio",
        },

        FIN_SERVICIO: {
          servicio: "FINALIZADO",
          asignacion: "activa",
        },
      };

      let ultimoEvento = null;

      for (const evento of ordenEventos) {
        const hora = tiempos[evento];

        if (hora !== null && hora !== undefined && hora !== "") {
          ultimoEvento = evento;
        }
      }

      if (!ultimoEvento) {
        return res.status(400).json({
          success: false,
          message: "Noexiste ningun tiempo registrado",
        });
      }

      const estadoActual = estados[ultimoEvento];

      await client.query("BEGIN");

      const servicioExiste = await client.query(
        `
                SELECT id_servicios
                FROM servicios
                WHERE id_servicios = $1
                FOR UPDATE
                `,
        [id],
      );

      if (servicioExiste.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          success: false,
          message: "El servicio no existe",
        });
      }

      const idUsuario = req.user?.id;

      const ip = req.ip;

      for (const evento of ordenEventos) {
        const hora = tiempos[evento];

        if (hora === null || hora === undefined || hora === "") {
          continue;
        }

        const tiempoExistente = await client.query(
          `
                    SELECT id_tiempos
                    FROM servicio_tiempos
                    WHERE id_servicio = $1
                        AND evento = $2
                    LIMIT 1
                    `,
          [id, evento],
        );

        if (tiempoExistente.rows.length > 0) {
          const idTiempo = tiempoExistente.rows[0].id_tiempos;

          const resultadoUpdate = await client.query(
            `
                        UPDATE servicio_tiempos
                        SET hora = $1::time
                        WHERE id_tiempos = $2
                            AND hora IS DISTINCT FROM $1::time
                        RETURNING id_tiempos, hora
                        `,
            [hora, idTiempo],
          );

          if (resultadoUpdate.rows.length > 0) {
            const nuevaHora = resultadoUpdate.rows[0].hora;

            await client.query(
              `
                            INSERT INTO audit_log (
                                id_usuario,
                                id_servicio,
                                accion,
                                modulo,
                                descripcion,
                                ip
                            )
                            VALUES ($1, $2, $3, $4, $5, $6)                            
                            `,
              [
                idUsuario,
                id,
                evento,
                "SEGUIMIENTO_PRIVADO",
                `ACTUALIZACION: ${evento} a las ${nuevaHora}`,
                ip,
              ],
            );
          }
        } else {
          const resultadoInsert = await client.query(
            `
                        INSERT INTO servicio_tiempos (
                            id_servicio,
                            evento,
                            hora
                        )
                        VALUES ($1, $2, $3::time)
                        RETURNING id_tiempos, hora
                        `,
            [id, evento, hora],
          );

          const nuevaHora = resultadoInsert.rows[0].hora;

          await client.query(
            `
                        INSERT INTO audit_log (
                            id_usuario,
                            id_servicio,
                            accion,
                            modulo,
                            descripcion,
                            ip
                        )
                        VALUES ($1, $2, $3, $4, $5, $6)
                        `,
            [
              idUsuario,
              id,
              evento,
              "SEGUIMIENTO_PRIVADO",
              `REGISTRO: ${evento} a las ${nuevaHora}`,
              ip,
            ],
          );
        }
      }

      if (ultimoEvento === "FIN_SERVICIO") {
        const horaFinalizacion = tiempos.FIN_SERVICIO;

        await client.query(
          `
                    UPDATE servicios
                    SET 
                        estatus_servicio = $1,
                        fecha_cierre = CURRENT_DATE + $2::time
                    WHERE id_servicios = $3
                    `,
          [estadoActual.servicio, horaFinalizacion, id],
        );
      } else {
        await client.query(
          `
                    UPDATE servicios
                    SET estatus_servicio = $1
                    WHERE id_servicios = $2
                    `,
          [estadoActual.servicio, id],
        );
      }

      await client.query(
        `
                UPDATE asignaciones
                SET estatus = $1
                WHERE id_asignacion = $2
                `,
        [estadoActual.asignacion, id_asignacion],
      );

      await client.query("COMMIT");

      res.json({
        success: true,
        message: "Tiempos y estados actualizados correctamente",

        id_servicios: id,
        id_asignacion: id_asignacion,

        ultimo_evento: ultimoEvento,

        estatus_servicio: estadoActual.servicio,

        estatus_asignacion: estadoActual.asignacion,
      });
    } catch (error) {
      await client.query("ROLLBACK");

      console.error("Error al guardar tiempos del servicio", error);

      res.status(500).json({
        success: false,
        message: "Error al guardar los tiempos del servicio",
        error: error.message,
      });
    } finally {
      client.release();
    }
  },
);

//Moficar servicio Privados
app.put(
  "/api/serviciosPrivados/modificar/:id",
  verifyToken,
  async (req, res) => {
    const client = await pool.connect();

    try {
      const { id } = req.params;

      const {
        id_asignacion,
        origen,
        destino,
        prioridad,
        tipo_traslado,
        tiempos,
        motivo,
      } = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: "El id del servicio es requerido",
        });
      }

      if (!id_asignacion) {
        return res.status(400).json({
          success: false,
          message: "El id_asignacion es requerido",
        });
      }

      if (!origen || !destino) {
        return res.status(400).json({
          success: false,
          message: "El lugar de origen y destino son requeridos",
        });
      }

      if (!tiempos || typeof tiempos !== "object") {
        return res.status(400).json({
          success: false,
          message: "Los tiempos son requeridos",
        });
      }

      if (!motivo || !motivo.trim()) {
        return res.status(400).json({
          success: false,
          message: "El motivo de modificacion es requerido",
        });
      }

      const ordenEventos = [
        "ACTIVACION",
        "ASIGNACION",
        "SALIDA_BASE",
        "LLEGADA_ORIGEN",
        "INICIO_TRASLADO",
        "LLEGADA_DESTINO",
        "REGRESO_ORIGEN",
        "LLEGADA_REGRESO",
        "LLEGADA_BASE",
        "FIN_SERVICIO",
      ];

      const estados = {
        ACTIVACION: {
          servicio: "ASIGNADO",
          asignacion: "activa",
        },

        ASIGNACION: {
          servicio: "ASIGNADO",
          asignacion: "enservicio",
        },

        SALIDA_BASE: {
          servicio: "EN_CAMINO",
          asignacion: "en_servicio",
        },

        LLEGADA_ORIGEN: {
          servicio: "EN_SITIO",
          asignacion: "en_servicio",
        },

        INICIO_TRASLADO: {
          servicio: "EN_TRASLADO",
          asignacion: "en_servicio",
        },

        LLEGADA_DESTINO: {
          servicio: "EN_DESTINO",
          asignacion: "en_servicio",
        },

        REGRESO_ORIGEN: {
          servicio: "EN_TRASLADO",
          asignacion: "en_servicio",
        },

        LLEGADA_REGRESO: {
          servicio: "EN_SITIO",
          asignacion: "en_servicio",
        },

        LLEGADA_BASE: {
          servicio: "EN_BASE",
          asignacion: "en_servicio",
        },

        FIN_SERVICIO: {
          servicio: "FINALIZADO",
          asignacion: "activa",
        },
      };

      await client.query("BEGIN");

      const servicioResult = await client.query(
        `
                SELECT
                    s.id_servicios,
                    s.id_asignacion,
                    s.estatus_servicio,

                    dp.id_datos,
                    dp.origen,
                    dp.destino,
                    dp.observaciones,

                    TRIM (
                        (regexp_match(
                            dp.observaciones,
                            'Tipo de traslado:\\s*([^,]+)'
                        ))[1]
                    ) AS tipo_traslado,

                    TRIM (
                        (regexp_match(
                            dp.observaciones,
                            'Prioridad:\\s*(,*)$'
                        ))[1]
                    ) AS prioridad

                FROM servicios s

                LEFT JOIN datos_particulares dp
                    ON s.id_servicios = dp.id_servicio

                WHERE s.id_servicios = $1

                FOR UPDATE OF s
                `,
        [id],
      );

      if (servicioResult.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          success: false,
          message: "El servicio no existe",
        });
      }

      const servicioActual = servicioResult.rows[0];

      const cambios = [];

      const asignacionAnterior = servicioActual.id_asignacion;

      const origenAnterior = servicioActual.origen;

      const destinoAnterior = servicioActual.destino;

      const tipoTrasladoAnterior = servicioActual.tipo_traslado;

      const prioridadAnterior = servicioActual.prioridad;

      const tipoTrasladoNuevo = tipo_traslado?.trim() || tipoTrasladoAnterior;

      const prioridadNueva = prioridad?.trim() || prioridadAnterior;

      if (Number(asignacionAnterior) !== Number(id_asignacion)) {
        cambios.push({
          campo: "ASIGNACION",
          anterior: asignacionAnterior,
          nuevo: id_asignacion,
        });
      }

      if (String(origenAnterior ?? "").trim() !== String(origen ?? "").trim()) {
        cambios.push({
          campo: "LUGAR_ORIGEN",
          anterior: origenAnterior,
          nuevo: origen,
        });
      }

      if (
        String(destinoAnterior ?? "").trim() !== String(destino ?? "").trim()
      ) {
        cambios.push({
          campo: "LUGAR_DESTINO",
          anterior: destinoAnterior,
          nuevo: destino,
        });
      }

      if (
        String(prioridadAnterior ?? "").trim() !==
        String(prioridad ?? "").trim()
      ) {
        cambios.push({
          campo: "PRIORIDAD",
          anterior: prioridadAnterior,
          nuevo: prioridadNueva,
        });
      }

      if (
        String(tipoTrasladoAnterior ?? "").trim() !==
        String(tipo_traslado ?? "").trim()
      ) {
        cambios.push({
          campo: "TIPO_TRASLADO",
          anterior: tipoTrasladoAnterior,
          nuevo: tipoTrasladoNuevo,
        });
      }

      const nuevaAsignacionResult = await client.query(
        `
                SELECT
                    id_asignacion,
                    estatus
                FROM asignaciones
                WHERE id_asignacion = $1
                FOR UPDATE
                `,
        [id_asignacion],
      );

      if (nuevaAsignacionResult.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          success: false,
          message: "La asignacion seleccionada no existe",
        });
      }

      for (const evento of ordenEventos) {
        const hora = tiempos[evento];

        if (hora !== null && hora !== undefined && hora !== "") {
          const tiempoExistente = await client.query(
            `
                        SELECT
                            id_tiempos,
                            hora
                        FROM servicio_tiempos
                        WHERE id_servicio = $1
                            AND evento = $2
                        LIMIT 1
                        `,
            [id, evento],
          );

          if (tiempoExistente.rows.length > 0) {
            const registro = tiempoExistente.rows[0];

            const resultadoUpdate = await client.query(
              `
                            UPDATE servicio_tiempos
                            SET hora = $1::time
                            WHERE id_tiempos = $2
                                AND hora IS DISTINCT FROM $1::time
                            RETURNING hora
                            `,
              [hora, registro.id_tiempos],
            );

            if (resultadoUpdate.rows.length > 0) {
              cambios.push({
                campo: evento,
                anterior: registro.hora,
                nuevo: resultadoUpdate.rows[0].hora,
              });
            }
          } else {
            const resultadoInsert = await client.query(
              `
                            INSERT INTO servicio_tiempos (
                                id_servicio,
                                evento,
                                hora
                            )
                            VALUES ($1, $2, $3::time)
                            RETURNING hora
                            `,
              [id, evento, hora],
            );

            cambios.push({
              campo: evento,
              anterior: null,
              nuevo: resultadoInsert.rows[0].hora,
            });
          }
        } else {
          const tiempoEliminado = await client.query(
            `
                        DELETE FROM servicio_tiempos
                        WHERE id_servicio = $1
                            AND evento = $2
                        RETURNING hora
                        `,
            [id, evento],
          );

          if (tiempoEliminado.rows.length > 0) {
            cambios.push({
              campo: evento,
              anterior: tiempoEliminado.rows[0].hora,
              nuevo: null,
            });
          }
        }
      }

      const ultimoEventoResult = await client.query(
        `
                SELECT evento 
                FROM servicio_tiempos
                WHERE id_servicio = $1
                ORDER BY array_position (
                    ARRAY[
                        'ACTIVACION',
                        'SALIDA_BASE',
                        'LLEGADA_ORIGEN',
                        'INICIO_TRASLADO',
                        'LLEGADA_DESTINO',
                        'REGRESO_ORIGEN',
                        'LLEGADA_REGRESO',
                        'LLEGADA_BASE',
                        'FIN_SERVICIO'
                    ],
                    evento
                ) DESC
                LIMIT 1
                `,
        [id],
      );

      if (ultimoEventoResult.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          success: false,
          message: "El servicio debe tener al menos un tiempo registrado",
        });
      }

      const ultimoEvento = ultimoEventoResult.rows[0].evento;

      const estadoActual = estados[ultimoEvento];

      if (!estadoActual) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          success: false,
          message: `No existe un estado configurado para el evento ${ultimoEvento}`,
        });
      }

      await client.query(
        `
                UPDATE servicios
                SET
                    id_asignacion = $1,
                    estatus_servicio = $2
                WHERE id_servicios = $3
                `,
        [id_asignacion, estadoActual.servicio, id],
      );

      const destinoExiste = await client.query(
        `
                SELECT id_datos
                FROM datos_particulares
                WHERE id_servicio = $1
                FOR UPDATE
                `,
        [id],
      );

      const nuevasObservaciones = `Tipo de traslado: ${tipoTrasladoNuevo}, Prioridad: ${prioridadNueva}`;

      if (destinoExiste.rows.length > 0) {
        await client.query(
          `
                    UPDATE datos_particulares
                    SET
                        origen = $1,
                        destino = $2,
                        observaciones = $3
                    WHERE id_servicio = $4
                    `,
          [origen, destino, nuevasObservaciones, id],
        );
      } else {
        await client.query(
          `
                    INSERT INTO datos_particulares (
                        id_servicio,
                        origen,
                        destino,
                        observaciones
                    )
                    VALUES ($1, $2, $3, $4)
                    `,
          [id, origen, destino, nuevasObservaciones],
        );
      }

      if (
        asignacionAnterior &&
        Number(asignacionAnterior) !== Number(id_asignacion)
      ) {
        await client.query(
          `
                    UPDATE asignaciones
                    SET estatus = 'activo'
                    WHERE id_asignacion = $1
                    `,
          [asignacionAnterior],
        );
      }

      await client.query(
        `
                UPDATE asignaciones
                SEt estatus = $1
                WHERE id_asignacion = $2
                `,
        [estadoActual.asignacion, id_asignacion],
      );

      const idUsuario = req.user.id;
      const ip = req.ip;

      if (cambios.length > 0) {
        const descripcionCambios = cambios
          .map((cambio) => {
            const anterior =
              cambio.anterior === null || cambio.anterior === undefined
                ? "SIN REGISTRO"
                : cambio.anterior;

            const nuevo =
              cambio.nuevo === null || cambio.nuevo === undefined
                ? "ElIMINADO"
                : cambio.nuevo;

            return `${cambio.campo}: ${anterior} -> ${nuevo}`;
          })
          .join(" | ");

        await client.query(
          `
                    INSERT INTO audit_log (
                        id_usuario,
                        id_servicio,
                        accion,
                        modulo,
                        descripcion,
                        ip
                    )
                    VALUES ($1, $2, $3, $4, $5, $6)
                    `,
          [
            idUsuario,
            id,
            "MODIFICACION",
            "SEGUIMIENTO_PRIVADO",
            `${motivo.trim()} | ${descripcionCambios}`,
            ip,
          ],
        );
      }

      await client.query("COMMIT");

      res.status(200).json({
        success: true,
        message: "Servicio modificado correctamente",

        id_servicios: id,

        id_asignacion_anterior: servicioActual.id_asignacion,

        id_asignacion_nueva: id_asignacion,

        ultimo_evento: ultimoEvento,

        estatus_servicio: estadoActual.servicio,

        estatus_asignacion: estadoActual.asignacion,
      });
    } catch (error) {
      await client.query("ROLLBACK");

      console.error("Error al modificar servicio Privado: ", error);

      res.status(500).json({
        success: false,
        message: "Error al modificar el servicio",
        error: error.message,
      });
    } finally {
      client.release();
    }
  },
);

//obtener servicios que requieran alerta de salida
app.get('/api/alertas', async (req, res) => {

  try {

    const query = 
      `
        SELECT 
          s.id_servicios,
          s.folio,
          s.estatus_servicio,
          s.fecha_creacion,

          a.id_asignacion,
          u.id_unidad,
          u.clave_unidad,

          asignacion.hora AS h_asignacion,
          salida.hora AS h_sal_base,

          EXTRACT(
            EPOCH FROM (
              CURRENT_TIMESTAMP -
              (s.fecha_creacion::date + asignacion.hora)
            )
          ) / 60 AS minutos_transcurridos

        FROM servicios s

        --- Obtener evento ASIGNACION
        INNER JOIN LATERAL (
          SELECT st.hora
          FROM servicio_tiempos st
          WHERE st.id_servicio = s.id_servicios
            AND st.evento = 'ASIGNACION'
          ORDER BY st.id_tiempos DESC 
          LIMIT 1
        ) asignacion ON true

        --- Buscar si ya existe SALIDA_BASE
        LEFT JOIN LATERAL (
          SELECT st.hora
          FROM servicio_tiempos st
          WHERE st.id_servicio = s.id_servicios
            AND st.evento = 'SALIDA_BASE'
          ORDER BY st.id_tiempos DESC
          LIMIT 1
        ) salida ON true

        LEFT JOIN asignaciones a
          ON a.id_asignacion = s.id_asignacion

        LEFT JOIN unidades u 
          ON u.id_unidad = a.id_unidad

        WHERE
          salida.hora IS NULL
          
          AND (
            CURRENT_TIMESTAMP -
            (s.fecha_creacion::date + asignacion.hora)
          ) >= INTERVAL '20 minutes'

          AND s.fecha_cierre IS NULL
          
          ORDER BY
            minutos_transcurridos DESC;
      `;

      const { rows } = await pool.query(query);

      res.json({
        success: true,
        alertas: rows
      });

  } catch (error) {

    console.error('Error al obtener alertas:', error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.listen(3001, "0.0.0.0", () => {
  console.log("Servidor en puerto 3001");
});
