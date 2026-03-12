const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const supabase = require('../config/supabase');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
};

// In-memory store for mock registered users
let mockUsers = [];

exports.login = async (req, res) => {
    try {
        const { id, password } = req.body;

        // Static fallback for demo purposes during transition
        if (id === 'admin' && password === 'admin') {
            return res.json({
                success: true,
                token: generateToken('admin', 'admin'),
                user: { id: 'admin', name: 'Administrator', email: 'admin@university.edu', role: 'admin' }
            });
        }
        if (id === 'student' && password === 'student') {
            return res.json({
                success: true,
                token: generateToken('student', 'student'),
                user: { id: 'student', name: 'Student User', email: 'student@university.edu', role: 'student' }
            });
        }

        const isMocking = process.env.SUPABASE_URL === 'https://your-project.supabase.co' || !process.env.SUPABASE_URL;

        if (isMocking) {
            const mockUser = mockUsers.find(u => u.id === id);
            if (mockUser) {
                const isMatch = await bcrypt.compare(password, mockUser.password);
                if (!isMatch) {
                    return res.status(401).json({ success: false, message: 'Invalid credentials' });
                }
                if (mockUser.status === 'blocked') {
                    return res.status(403).json({ success: false, message: 'Account is blocked. Contact administrator.' });
                }
                return res.json({
                    success: true,
                    token: generateToken(mockUser.id, mockUser.role),
                    user: {
                        id: mockUser.id,
                        name: mockUser.name,
                        email: mockUser.email,
                        role: mockUser.role
                    }
                });
            }
        }

        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        if (user.status === 'blocked') {
            return res.status(403).json({ success: false, message: 'Account is blocked. Contact administrator.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const subAdminRoles = ['Academic Admin', 'Infrastructure Admin', 'Hostel Admin', 'Transport Admin', 'Discipline Admin'];
        if (user.role === 'staff' && subAdminRoles.includes(user.dept)) {
            user.role = user.dept;
        }

        res.json({
            success: true,
            token: generateToken(user.id, user.role),
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.register = async (req, res) => {
    try {
        const { id, name, email, password } = req.body;

        if (!id || !name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required (id, name, email, password).' });
        }

        const isMocking = process.env.SUPABASE_URL === 'https://your-project.supabase.co' || !process.env.SUPABASE_URL;

        if (isMocking) {
            // Check if user already exists in mock store or matches demo accounts
            if (id === 'admin' || id === 'student' || mockUsers.find(u => u.id === id)) {
                return res.status(400).json({ success: false, message: 'User ID already exists.' });
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            const newUser = { id, name, email, password: hashedPassword, role: 'student', status: 'active' };
            mockUsers.push(newUser);

            return res.status(201).json({
                success: true,
                token: generateToken(newUser.id, newUser.role),
                user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
            });
        }

        // Check if user already exists in Supabase by ID
        const { data: existingUser } = await supabase
            .from('users')
            .select('id')
            .eq('id', id)
            .single();

        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User ID already exists.' });
        }

        // Check if email already exists
        const { data: existingEmail } = await supabase
            .from('users')
            .select('id')
            .eq('email', email)
            .single();

        if (existingEmail) {
            return res.status(400).json({ success: false, message: 'Email address is already registered.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const { data: newUser, error } = await supabase
            .from('users')
            .insert([{ id, name, email, password: hashedPassword, role: 'student', status: 'active' }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            success: true,
            token: generateToken(newUser.id, newUser.role),
            user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
        });

    } catch (error) {
        // Handle duplicate key constraint errors with friendly messages
        if (error.message && error.message.includes('duplicate key')) {
            if (error.message.includes('email')) {
                return res.status(400).json({ success: false, message: 'Email address is already registered.' });
            }
            return res.status(400).json({ success: false, message: 'User ID already exists.' });
        }
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        if (userId === 'admin' || userId === 'student') {
            return res.json({ success: true, message: 'Demo account password updated (simulated)' });
        }

        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (error || !user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Incorrect current password' });
        }

        const salt = await bcrypt.genSalt(10);
        const newHashedPassword = await bcrypt.hash(newPassword, salt);

        const { error: updateError } = await supabase
            .from('users')
            .update({ password: newHashedPassword })
            .eq('id', userId);

        if (updateError) throw updateError;

        res.json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};
