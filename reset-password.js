require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// User Model
const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    passwordHash: String,
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    streak: { type: Number, default: 0 },
    achievements: { type: Array, default: [] }
});

const User = mongoose.model('User', userSchema);

// Reset password for yukesh5@gmail.com
async function resetPassword() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        const email = 'yukesh5@gmail.com';
        const newPassword = 'yukesh123'; // Your new password

        const user = await User.findOne({ email });

        if (!user) {
            console.log(`❌ User not found: ${email}`);
            mongoose.connection.close();
            return;
        }

        console.log(`Found user: ${user.name} (${user.email})`);
        console.log(`Current Level: ${user.level}, XP: ${user.xp}\n`);

        // Hash the new password
        const salt = await bcrypt.genSalt(10);
        user.passwordHash = await bcrypt.hash(newPassword, salt);
        await user.save();

        console.log('✅ Password reset successfully!');
        console.log('========================');
        console.log(`Email: ${email}`);
        console.log(`New Password: ${newPassword}`);
        console.log('========================\n');
        console.log('🎯 You can now login with these credentials!');

        mongoose.connection.close();
    } catch (err) {
        console.error('❌ Error:', err.message);
        mongoose.connection.close();
    }
}

resetPassword();
