const supabase = require('../config/supabase');
const bcrypt = require('bcryptjs');

exports.createUser = async (req, res) => {
    try {
        const { id, name, email, password, role, course, contact, dept } = req.body;

        const { data: userExists } = await supabase
            .from('users')
            .select('id')
            .eq('id', id)
            .maybeSingle();

        if (userExists) {
            return res.status(400).json({ success: false, message: 'User ID already exists' });
        }

        const plainPwd = password || 'password123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(plainPwd, salt);

        let dbRole = role;
        let dbDept = dept;
        const subAdminRoles = ['Academic Admin', 'Infrastructure Admin', 'Hostel Admin', 'Transport Admin', 'Discipline Admin'];
        if (subAdminRoles.includes(role)) {
            dbRole = 'staff';
            dbDept = role;
        }

        const { data: user, error } = await supabase
            .from('users')
            .insert([{
                id, name, email, role: dbRole,
                password: hashedPassword,
                course, contact, dept: dbDept,
                status: 'active'
            }])
            .select()
            .single();

        if (error) throw error;

        await supabase.from('notifications').insert([{
            role: 'admin',
            title: 'New Account',
            message: `${role} account ${name} (${id}) was registered.`,
            icon: role === 'student' ? 'fa-user-graduate' : 'fa-user-shield'
        }]);

        res.status(201).json({ success: true, data: { id: user.id, name: user.name, role: user.role } });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Failed to create user', error: error.message });
    }
};

exports.getUsers = async (req, res) => {
    try {
        const { data: users, error } = await supabase
            .from('users')
            .select('id, name, email, role, course, contact, dept, status, created_at')
            .eq('role', 'student')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.toggleUserStatus = async (req, res) => {
    try {
        const { id } = req.params;

        const { data: user, error: fetchError } = await supabase
            .from('users')
            .select('id, status')
            .eq('id', id)
            .single();

        if (fetchError || !user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const newStatus = user.status === 'blocked' ? 'active' : 'blocked';

        const { data: updatedUser, error: updateError } = await supabase
            .from('users')
            .update({ status: newStatus })
            .eq('id', id)
            .select('id, status')
            .single();

        if (updateError) throw updateError;
        res.json({ success: true, data: updatedUser });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { error } = await supabase
            .from('users')
            .delete()
            .eq('id', id);

        if (error) throw error;
        res.json({ success: true, message: 'User deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};
