const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    try{

        const authHeader = req.headers.authorization;

        if (!authHeader) {
            
            return res.status(401).json({
                success: false,
                message: 'Token rquerido'
            });
        }

        const token = authHeader.split(' ')[1];

        const decode = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decode;

        next();
    } catch (error) {

        console.error('Error JWT:', error);
        
        return res.status(401).json({
            success: false,
            message: 'Token invalido',
            error: error.message
        });
    }
};

module.exports = verifyToken;