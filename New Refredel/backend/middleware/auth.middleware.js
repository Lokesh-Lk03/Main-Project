const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
    try {
        let token;

        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // { id, role }
        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: 'Token is invalid or expired' });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        let allowedRoles = [...roles];
        if (allowedRoles.includes('admin') || allowedRoles.includes('staff')) {
            const subAdminRoles = ['Academic Admin', 'Infrastructure Admin', 'Hostel Admin', 'Transport Admin', 'Discipline Admin'];
            subAdminRoles.forEach(r => {
                if (!allowedRoles.includes(r)) allowedRoles.push(r);
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ success: false, message: 'User role is not authorized to access this route' });
        }
        next();
    };
};

module.exports = { protect, authorize };
