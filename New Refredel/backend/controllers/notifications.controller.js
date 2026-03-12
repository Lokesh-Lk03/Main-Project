const supabase = require('../config/supabase');

exports.getNotifications = async (req, res) => {
    try {
        const { data: notifications, error } = await supabase
            .from('notifications')
            .select('*')
            .or(`userId.eq.${req.user.id},role.eq.${req.user.role}`)
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) throw error;

        res.json({ success: true, data: notifications || [] });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.markRead = async (req, res) => {
    try {
        const { id } = req.params;
        const { error } = await supabase
            .from('notifications')
            .update({ read: true })
            .eq('id', id);

        if (error) throw error;
        res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.markAllRead = async (req, res) => {
    try {
        const { error } = await supabase
            .from('notifications')
            .update({ read: true })
            .or(`userId.eq.${req.user.id},role.eq.${req.user.role}`);

        if (error) throw error;
        res.json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.clearNotifications = async (req, res) => {
    try {
        const { error } = await supabase
            .from('notifications')
            .delete()
            .or(`userId.eq.${req.user.id},role.eq.${req.user.role}`);

        if (error) throw error;
        res.json({ success: true, message: 'Notifications cleared' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};
