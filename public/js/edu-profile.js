document.addEventListener('DOMContentLoaded', () => {
    checkEducationProfile();
});

// Check if user has an education profile
async function checkEducationProfile() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const response = await fetch('/api/auth/me', {
            headers: { 'x-auth-token': token }
        });
        const user = await response.json();

        // If profile is missing or incomplete, show modal
        if (!user.educationProfile || !user.educationProfile.type) {
            document.getElementById('edu-profile-modal').style.display = 'flex';
        }
    } catch (err) {
        console.error('Error checking profile:', err);
    }
}

function toggleEduFields() {
    const type = document.getElementById('edu-type').value;
    const schoolFields = document.getElementById('school-fields');
    const collegeFields = document.getElementById('college-fields');

    if (type === 'School') {
        schoolFields.style.display = 'block';
        collegeFields.style.display = 'none';

        // Reset College fields
        document.getElementById('edu-major').value = '';
        document.getElementById('edu-year').value = '';
    } else if (type === 'College') {
        schoolFields.style.display = 'none';
        collegeFields.style.display = 'block';

        // Reset School fields
        document.getElementById('edu-standard').value = '';
        document.getElementById('edu-board').value = '';
    }
}

async function saveEducationProfile(event) {
    event.preventDefault();

    const type = document.getElementById('edu-type').value;
    const details = {};

    if (!type) {
        alert('Please select your education type.');
        return;
    }

    if (type === 'School') {
        const standard = document.getElementById('edu-standard').value;
        const board = document.getElementById('edu-board').value;
        if (!standard) {
            alert('Please select your class.');
            return;
        }
        details.standard = standard;
        details.board = board;
    } else {
        const major = document.getElementById('edu-major').value;
        const year = document.getElementById('edu-year').value;
        if (!major || !year) {
            alert('Please fill in Department and Year.');
            return;
        }
        details.major = major;
        details.year = year;
    }

    const token = localStorage.getItem('token');
    try {
        const res = await fetch('/api/auth/update-education-profile', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ type, details })
        });

        const data = await res.json();
        if (res.ok) {
            alert('Profile Saved! Your learning experience is now personalized.');
            closeEduModal();
        } else {
            alert(data.msg || 'Error saving profile');
        }
    } catch (err) {
        console.error('Error:', err);
        alert('Server Error');
    }
}

function closeEduModal() {
    document.getElementById('edu-profile-modal').style.display = 'none';
}
