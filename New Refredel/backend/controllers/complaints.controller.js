const supabase = require('../config/supabase');

// Mock data for demo purposes if Supabase is not configured
let mockComplaints = []; exports.createComplaint = async (req, res) => {
    try {
        // payload from frontend React modal
        const { type, subject, description, course, school } = req.body;

        const complaintData = {
            id: 'CMP' + Math.floor(Math.random() * 90000 + 10000),
            studentId: req.user.id,
            type: type || 'Other',
            subject: subject,
            description: description,
            status: 'New',
            created_at: new Date().toISOString(),
            attachment_url: null
        };

        const isMocking = process.env.SUPABASE_URL === 'https://your-project.supabase.co' || !process.env.SUPABASE_URL;

        if (isMocking) {
            complaintData.course = course || req.user?.course || '';
            complaintData.school = school || req.user?.dept || '';
            mockComplaints.push(complaintData);
            return res.status(201).json({ success: true, data: complaintData });
        }

        // Update the user's profile with the selected course and school
        if (course || school) {
            const updatePayload = {};
            if (course) updatePayload.course = course;
            if (school) updatePayload.dept = school;
            await supabase.from('users').update(updatePayload).eq('id', req.user.id);
        }

        // Handle file upload to Supabase Storage if an attachment was sent
        if (req.file) {
            const fileExt = req.file.originalname.split('.').pop();
            const fileName = `${complaintData.id}-${Date.now()}.${fileExt}`;

            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('complaint-attachments')
                .upload(fileName, req.file.buffer, {
                    contentType: req.file.mimetype,
                    upsert: false
                });

            if (uploadError) {
                console.error('Supabase Storage Upload Error:', uploadError);
                throw new Error('Failed to upload attachment: ' + uploadError.message);
            }

            // Get the public URL for the uploaded file
            const { data: publicUrlData } = supabase.storage
                .from('complaint-attachments')
                .getPublicUrl(fileName);

            complaintData.attachment_url = publicUrlData.publicUrl;
        }

        const { data: complaint, error } = await supabase
            .from('complaints')
            .insert([complaintData])
            .select()
            .single();

        if (error) {
            console.error('Supabase Insert Error:', error);
            throw error;
        }

        // Notify admins
        await supabase.from('notifications').insert([{
            role: 'admin',
            title: 'New Complaint',
            message: `Student ${req.user.id} submitted complaint ${complaint.id}.`,
            icon: 'fa-inbox'
        }]);

        // Notify student
        await supabase.from('notifications').insert([{
            userId: req.user.id,
            title: 'Complaint Submitted',
            message: `Your complaint ${complaint.id} has been received.`,
            icon: 'fa-paper-plane'
        }]);

        res.status(201).json({ success: true, data: complaint });
    } catch (error) {
        console.error('Create Complaint Catch Error:', error);
        require('fs').writeFileSync('last_error.txt', JSON.stringify({ user: req.user, message: error.message, code: error.code, details: error.details, hint: error.hint }, null, 2));
        res.status(400).json({ success: false, message: 'Failed to create complaint', error: error.message || error });
    }
};

exports.getComplaints = async (req, res) => {
    try {
        const isMocking = process.env.SUPABASE_URL === 'https://your-project.supabase.co' || !process.env.SUPABASE_URL;

        if (isMocking) {
            const userComplaints = req.user.role === 'student'
                ? mockComplaints.filter(c => c.studentId === req.user.id)
                : mockComplaints;

            // sort by created_at descending
            userComplaints.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            return res.json({ success: true, data: userComplaints });
        }

        let query = supabase.from('complaints').select(`
            *,
            users:studentId (
                course,
                dept
            )
        `).order('created_at', { ascending: false });

        if (req.user.role === 'student') {
            query = query.eq('studentId', req.user.id);
        }

        const { data: rawComplaints, error } = await query;

        if (error) throw error;

        console.log("rawComplaints[0]: ", rawComplaints[0]);

        // Flatten the users relation back into the complaints objects
        const complaints = rawComplaints.map(c => {
            // Apply mock data for the demo 'student' account
            if (c.studentId === 'student') {
                return {
                    ...c,
                    course: c.course || c.users?.course || 'MCA',
                    school: c.school || c.users?.dept || 'School of Computing'
                };
            }
            return {
                ...c,
                course: c.course || c.users?.course || '',
                school: c.school || c.users?.dept || ''
            };
        });

        res.json({ success: true, data: complaints });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.updateComplaint = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, referral, remarks } = req.body;

        const isMocking = process.env.SUPABASE_URL === 'https://your-project.supabase.co' || !process.env.SUPABASE_URL;

        if (isMocking) {
            const complaintIndex = mockComplaints.findIndex(c => c.id === id);
            if (complaintIndex === -1) {
                return res.status(404).json({ success: false, message: 'Complaint not found' });
            }
            mockComplaints[complaintIndex] = { ...mockComplaints[complaintIndex], status, referral: referral || '', remarks: remarks || '' };
            return res.json({ success: true, data: mockComplaints[complaintIndex] });
        }

        const { data: complaintOptions, error: fetchError } = await supabase
            .from('complaints')
            .select('*')
            .eq('id', id);

        if (fetchError || !complaintOptions || complaintOptions.length === 0) {
            return res.status(404).json({ success: false, message: 'Complaint not found' });
        }

        const complaint = complaintOptions[0];
        const oldStatus = complaint.status;

        const { data: updatedComplaint, error: updateError } = await supabase
            .from('complaints')
            .update({ status, referral: referral || '', remarks: remarks || '' })
            .eq('id', id)
            .select()
            .single();

        if (updateError) throw updateError;

        if (oldStatus !== status) {
            await supabase.from('notifications').insert([{
                userId: complaint.studentId,
                title: 'Complaint Updated',
                message: `Your complaint ${id} status changed to ${status}.`,
                icon: 'fa-circle-dot'
            }]);
        }

        res.json({ success: true, data: updatedComplaint });
    } catch (error) {
        console.error('Update Complaint Error:', error);
        require('fs').writeFileSync('update_error.txt', JSON.stringify({ message: error.message, code: error.code, details: error.details, hint: error.hint }, null, 2));

        // Check if error is a Postgres CHECK constraint violation (code 23514)
        if (error.code === '23514' || (error.message && error.message.includes('check constraint'))) {
            return res.status(400).json({
                success: false,
                message: 'Database constraint violation: Cannot save "Reopened" status. Please run the provided SQL fix in Supabase.',
                error: error.message
            });
        }

        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};
