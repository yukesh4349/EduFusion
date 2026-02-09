require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('✅ Connected to MongoDB\n');

        // Get the User model
        const User = mongoose.model('User', new mongoose.Schema({
            name: String,
            email: String,
            passwordHash: String,
            xp: { type: Number, default: 0 },
            level: { type: Number, default: 1 },
            streak: { type: Number, default: 0 },
            achievements: { type: Array, default: [] }
        }));

        // List all users
        const users = await User.find({}).select('name email xp level');
        console.log('📋 All users in database:');
        console.log('========================');
        if (users.length === 0) {
            console.log('❌ No users found! You need to create a new account.');
        } else {
            users.forEach((user, index) => {
                console.log(`${index + 1}. Email: ${user.email}`);
                console.log(`   Name: ${user.name}`);
                console.log(`   Level: ${user.level}, XP: ${user.xp}`);
                console.log('---');
            });
        }

        console.log('\n💡 To test login with an existing account:');
        console.log('   Use the email shown above and the password you created');
        console.log('\n💡 If you forgot your password:');
        console.log('   Create a new account with a different email');
        console.log('\n💡 To reset a password (enter email below):');
        console.log('   Uncomment the code section at the bottom of this script\n');

        // UNCOMMENT THIS SECTION TO RESET PASSWORD FOR A SPECIFIC USER:
        /*
        const emailToReset = 'your-email@example.com'; // ← Change this
        const newPassword = 'newpassword123'; // ← Change this
        
        const user = await User.findOne({ email: emailToReset });
        if (user) {
          const salt = await bcrypt.genSalt(10);
          user.passwordHash = await bcrypt.hash(newPassword, salt);
          await user.save();
          console.log(`✅ Password reset successfully for ${emailToReset}`);
          console.log(`   New password: ${newPassword}`);
        } else {
          console.log(`❌ User not found: ${emailToReset}`);
        }
        */

        mongoose.connection.close();
    })
    .catch(err => {
        console.error('❌ MongoDB Error:', err.message);
        process.exit(1);
    });
