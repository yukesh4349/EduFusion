// Settings Page Logic

// Load current user data
async function loadCurrentSettings() {
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/auth/me`, {
            headers: { 'x-auth-token': token }
        });
        const user = await res.json();

        document.getElementById('new-name').value = user.name;
        document.getElementById('current-email').value = user.email;

        // Load profile picture
        if (user.profilePicture) {
            document.getElementById('profile-preview').src = user.profilePicture;
        }

        // Load theme preference
        const savedTheme = localStorage.getItem('theme') || 'dark';
        updateThemeDisplay(savedTheme);

        // Load Education Profile
        if (user.educationProfile) {
            const eduType = document.getElementById('setting-edu-type');
            eduType.value = user.educationProfile.type || '';
            toggleSettingEduFields();

            if (user.educationProfile.type === 'School') {
                document.getElementById('setting-edu-standard').value = user.educationProfile.standard || '';
                document.getElementById('setting-edu-board').value = user.educationProfile.board || '';
            } else if (user.educationProfile.type === 'College') {
                document.getElementById('setting-edu-major').value = user.educationProfile.major || '';
                document.getElementById('setting-edu-year').value = user.educationProfile.year || '';
            }
        }
    } catch (err) {
        console.error('Error loading settings:', err);
        alert('Failed to load settings');
    }
}

// Toggle Education Fields
function toggleSettingEduFields() {
    const type = document.getElementById('setting-edu-type').value;
    const schoolFields = document.getElementById('setting-school-fields');
    const collegeFields = document.getElementById('setting-college-fields');

    if (type === 'School') {
        schoolFields.style.display = 'block';
        collegeFields.style.display = 'none';
    } else if (type === 'College') {
        schoolFields.style.display = 'none';
        collegeFields.style.display = 'block';
    } else {
        schoolFields.style.display = 'none';
        collegeFields.style.display = 'none';
    }
}

// Update Education Profile
async function updateEducationSettings() {
    const type = document.getElementById('setting-edu-type').value;
    if (!type) {
        alert('Please select an education type');
        return;
    }

    const details = {};
    if (type === 'School') {
        details.standard = document.getElementById('setting-edu-standard').value;
        details.board = document.getElementById('setting-edu-board').value;
        if (!details.standard) {
            alert('Please select your Class');
            return;
        }
    } else {
        details.major = document.getElementById('setting-edu-major').value;
        details.year = document.getElementById('setting-edu-year').value;
        if (!details.major || !details.year) {
            alert('Please fill in Major and Year');
            return;
        }
    }

    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/auth/update-education-profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ type, details })
        });

        const data = await res.json();
        if (res.ok) {
            alert('Education Profile Updated!');
            // Notify dashboard to refresh
            window.parent.postMessage({ type: 'USER_DATA_UPDATED' }, '*');
        } else {
            alert(data.msg || 'Update failed');
        }
    } catch (err) {
        console.error('Error updating education:', err);
        alert('Server Error');
    }
}

// Preview Profile Image
function previewProfileImage(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            document.getElementById('profile-preview').src = e.target.result;
        }
        reader.readAsDataURL(file);
    }
}

// Upload Profile Picture
async function uploadProfilePicture() {
    const fileInput = document.getElementById('profile-upload');
    const file = fileInput.files[0];

    if (!file) {
        alert("Please select an image first.");
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("File size too large. Max is 2MB.");
        return;
    }

    const reader = new FileReader();
    reader.onload = async function (e) {
        const base64Image = e.target.result;

        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`${API_URL}/auth/update-avatar`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({ profilePicture: base64Image })
            });

            if (res.ok) {
                alert("Profile picture updated!");

                // Update local storage if needed, or notify parent
                const user = JSON.parse(localStorage.getItem('user'));
                user.profilePicture = base64Image;
                localStorage.setItem('user', JSON.stringify(user));

                // Notify parent dashboard to update the avatar immediately
                window.parent.postMessage({ type: 'USER_DATA_UPDATED' }, '*');
            } else if (res.status === 413) {
                alert("Image too large for server. Please try a smaller image.");
            } else {
                const data = await res.json().catch(() => ({}));
                alert(data.msg || `Failed to update profile picture (Status: ${res.status})`);
            }
        } catch (err) {
            console.error("Error updating avatar:", err);
            alert("Error updating profile picture.");
        }
    };
    reader.readAsDataURL(file);
}

// Update Username
async function updateName() {
    const newName = document.getElementById('new-name').value.trim();

    if (!newName) {
        alert('Please enter a username');
        return;
    }

    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/auth/update-name`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ name: newName })
        });

        const data = await res.json();

        if (res.ok) {
            alert('Username updated successfully!');
            // Update local storage
            const user = JSON.parse(localStorage.getItem('user'));
            user.name = newName;
            localStorage.setItem('user', JSON.stringify(user));
        } else {
            alert(data.msg || 'Failed to update username');
        }
    } catch (err) {
        console.error('Error updating name:', err);
        alert('Failed to update username');
    }
}

// Change Password
async function changePassword() {
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (!currentPassword || !newPassword || !confirmPassword) {
        alert('Please fill in all password fields');
        return;
    }

    if (newPassword !== confirmPassword) {
        alert('New passwords do not match');
        return;
    }

    if (newPassword.length < 6) {
        alert('New password must be at least 6 characters long');
        return;
    }

    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/auth/change-password`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        });

        const data = await res.json();

        if (res.ok) {
            alert('Password changed successfully!');
            // Clear password fields
            document.getElementById('current-password').value = '';
            document.getElementById('new-password').value = '';
            document.getElementById('confirm-password').value = '';
        } else {
            alert(data.msg || 'Failed to change password');
        }
    } catch (err) {
        console.error('Error changing password:', err);
        alert('Failed to change password');
    }
}

// Set Theme
function setTheme(theme) {
    localStorage.setItem('theme', theme);
    updateThemeDisplay(theme);

    if (theme === 'light') {
        alert('Light mode is coming soon! For now, dark mode will remain active.');
    } else {
        alert('Theme set to Dark Mode');
    }
}

function updateThemeDisplay(theme) {
    document.getElementById('current-theme').textContent = theme === 'dark' ? 'Dark' : 'Light';

    // Update button styles
    if (theme === 'dark') {
        document.getElementById('dark-theme-btn').className = 'btn btn-primary';
        document.getElementById('light-theme-btn').className = 'btn btn-outline';
    } else {
        document.getElementById('dark-theme-btn').className = 'btn btn-outline';
        document.getElementById('light-theme-btn').className = 'btn btn-primary';
    }
}

// Delete Account
async function deleteAccount() {
    const confirmation = confirm('Are you ABSOLUTELY sure you want to delete your account? This action cannot be undone. All your data will be permanently deleted.');

    if (!confirmation) return;

    const doubleCheck = prompt('Type "DELETE" to confirm account deletion:');

    if (doubleCheck !== 'DELETE') {
        alert('Account deletion cancelled');
        return;
    }

    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/auth/delete-account`, {
            method: 'DELETE',
            headers: {
                'x-auth-token': token
            }
        });

        if (res.ok) {
            alert('Your account has been deleted. We\'re sorry to see you go.');
            localStorage.clear();
            window.location.href = 'index.html';
        } else {
            const data = await res.json();
            alert(data.msg || 'Failed to delete account');
        }
    } catch (err) {
        console.error('Error deleting account:', err);
        alert('Failed to delete account');
    }
}

// Load settings on page load
loadCurrentSettings();
