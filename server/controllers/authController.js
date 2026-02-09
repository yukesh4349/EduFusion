const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.signup = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        user = new User({ name, email, passwordHash });
        await user.save();

        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email, xp: user.xp, level: user.level } });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email, xp: user.xp, level: user.level } });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        // Streak Logic
        const now = new Date();
        const lastLogin = new Date(user.lastLogin || user.createdAt);

        const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const lastDate = new Date(lastLogin.getFullYear(), lastLogin.getMonth(), lastLogin.getDate());

        const diffTime = todayDate - lastDate; // milliseconds
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        let updated = false;

        if (diffDays === 1) {
            user.streak += 1;
            user.lastLogin = now;
            updated = true;
        } else if (diffDays > 1) {
            user.streak = 1; // Reset if missed a day
            user.lastLogin = now;
            updated = true;
        } else if (user.streak === 0) {
            user.streak = 1; // Initial streak
            user.lastLogin = now;
            updated = true;
        }

        if (updated) {
            await user.save();
        }

        const userResponse = user.toObject();
        delete userResponse.passwordHash;
        res.json(userResponse);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Update Username
exports.updateName = async (req, res) => {
    const { name } = req.body;
    try {
        if (!name || name.trim().length === 0) {
            return res.status(400).json({ msg: 'Name is required' });
        }

        const user = await User.findById(req.user.id);
        user.name = name.trim();
        await user.save();

        res.json({ msg: 'Name updated successfully', user: { id: user.id, name: user.name, email: user.email } });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Change Password
exports.changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    try {
        const user = await User.findById(req.user.id);

        // Verify current password
        const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Current password is incorrect' });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        user.passwordHash = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.json({ msg: 'Password changed successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Delete Account
exports.deleteAccount = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.user.id);
        res.json({ msg: 'Account deleted successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Update Avatar
exports.updateAvatar = async (req, res) => {
    const { profilePicture } = req.body;
    try {
        if (!profilePicture) {
            return res.status(400).json({ msg: 'Image data required' });
        }

        const user = await User.findById(req.user.id);
        user.profilePicture = profilePicture;
        await user.save();

        res.json({ msg: 'Avatar updated successfully', profilePicture: user.profilePicture });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Update Education Profile
exports.updateEducationProfile = async (req, res) => {
    const { type, details } = req.body;
    try {
        if (!['School', 'College'].includes(type)) {
            return res.status(400).json({ msg: 'Invalid education type' });
        }

        const user = await User.findById(req.user.id);
        user.educationProfile = { type, details };
        await user.save();

        res.json({ msg: 'Education profile updated', educationProfile: user.educationProfile });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};
