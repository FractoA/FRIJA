
const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validar datos recibidos
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Ingresa tu correo y contraseña.'
            });
        }

        // Buscar usuario en MariaDB
        const [rows] = await pool.execute(
            `SELECT user_id, first_name, paternal_last_name,
                    maternal_last_name, email, password, role,
                    status, branch_id
             FROM users
             WHERE email = ?
             LIMIT 1`,
            [email.trim().toLowerCase()]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas.'
            });
        }

        const user = rows[0];

        // Verificar contraseña
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas.'
            });
        }

        // Verificar estado de la cuenta
        if (user.status !== 'ACTIVE') {
            return res.status(403).json({
                success: false,
                message: 'Tu cuenta no está activa.'
            });
        }

        // Responder sin exponer la contraseña
        return res.status(200).json({
            success: true,
            message: 'Inicio de sesión exitoso.',
            user: {
                user_id: user.user_id,
                first_name: user.first_name,
                paternal_last_name: user.paternal_last_name,
                maternal_last_name: user.maternal_last_name,
                email: user.email,
                role: user.role,
                branch_id: user.branch_id
            }
        });

    } catch (error) {
        console.error('Error en autenticación:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor.'
        });
    }
});

module.exports = router;
