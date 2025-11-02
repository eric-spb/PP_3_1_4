// Основные функции для админ панели
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin panel loaded');
    loadUsers();
    initializeRoleCheckboxes();
    initializeAddUserForm();
    initializeEditUserForm();
});

//--------------------------------------------------------------------------------------------------------------------------------
//Загружаем пользователей в таблицу
async function loadUsers() {
    try {
        showAlert('Loading users...', 'info');
        console.log('Fetching users from API...');

        const response = await fetch('/api/admin/users');

        console.log('Response status:', response.status);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const users = await response.json();
        console.log('Users received:', users);
        displayUsers(users);
        showAlert('Users loaded successfully', 'success');

    } catch (error) {
        console.error('Error loading users:', error);
        showAlert('Error loading users: ' + error.message, 'danger');
    }
}

//--------------------------------------------------------------------------------------------------------------------------------
// Отображение пользователей в таблице
function displayUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    const loadingMessage = document.getElementById('loadingMessage');

    if (loadingMessage) {
        loadingMessage.remove();
    }

    if (!users || users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No users found</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id || ''}</td>
            <td>${user.firstName || ''}</td>
            <td>${user.lastName || ''}</td>
            <td>${user.age || ''}</td>
            <td>${user.email || ''}</td>
            <td>${getRolesString(user.roles)}</td>
            <td>
                <button type="button" class="btn btn-warning btn-sm" onclick="editUser(${user.id})">
                    Edit
                </button>
            </td>
            <td>
                <button type="button" class="btn btn-danger btn-sm" onclick="deleteUser(${user.id})">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');
}

//--------------------------------------------------------------------------------------------------------------------------------
// Вспомогательные функции
function getRolesString(roles) {
    if (!roles) return '';
    if (Array.isArray(roles)) {
        return roles.map(role => {
            if (typeof role === 'string') return role;
            return role.name || role.authority || 'ROLE_UNKNOWN';
        }).join(', ');
    }
    return roles;
}

function getSelectedRoles() {
    const roles = [];
    document.querySelectorAll('input[name="roles"]:checked').forEach(checkbox => {
        roles.push(checkbox.value);
    });
    return roles;
}

function getSelectedEditRoles() {
    const roles = [];
    document.querySelectorAll('input[name="editRoles"]:checked').forEach(checkbox => {
        roles.push(checkbox.value);
    });
    return roles;
}

function initializeRoleCheckboxes() {
    const roleCheckboxes = document.querySelectorAll('input[name="roles"]');
    roleCheckboxes.forEach(checkbox => {
        if (!checkbox.hasAttribute('checked')) {
            checkbox.checked = false;
        }
    });
}

//--------------------------------------------------------------------------------------------------------------------------------
// Уведомления
function showAlert(message, type = 'info') {
    const alertsContainer = document.getElementById('alertsContainer');
    const alertId = 'alert-' + Date.now();

    const alertHTML = `
        <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;

    alertsContainer.innerHTML += alertHTML;

    setTimeout(() => {
        const alertElement = document.getElementById(alertId);
        if (alertElement) {
            alertElement.remove();
        }
    }, 4000);
}

//--------------------------------------------------------------------------------------------------------------------------------
// Функции для работы с пользователями (глобальные)

// УДАЛИТЕ дублирующиеся функции и оставьте только эти:

window.editUser = function(userId) {
    console.log('=== EDIT USER CLICKED ===');
    console.log('User ID:', userId);

    const editModalElement = document.getElementById('editUserModal');
    console.log('Edit modal element:', editModalElement);

    if (!editModalElement) {
        console.error('❌ Edit modal not found!');
        showAlert('Edit modal not found', 'danger');
        return;
    }

    fetch(`/api/admin/users/${userId}`)
        .then(response => {
            console.log('Response status:', response.status);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(user => {
            console.log('User data loaded:', user);

            document.getElementById('editUserId').value = user.id;
            document.getElementById('editFirstName').value = user.firstName || '';
            document.getElementById('editLastName').value = user.lastName || '';
            document.getElementById('editAge').value = user.age || '';
            document.getElementById('editEmail').value = user.email || '';
            document.getElementById('editPassword').value = '';

            // Устанавливаем роли
            document.querySelectorAll('input[name="editRoles"]').forEach(checkbox => {
                const roleNames = Array.isArray(user.roles) ?
                    user.roles.map(role => typeof role === 'string' ? role : role.name) :
                    [];
                checkbox.checked = roleNames.includes(checkbox.value);
            });

            // Открываем модальное окно
            console.log('Opening edit modal...');
            const editModal = new bootstrap.Modal(editModalElement);
            editModal.show();
            console.log('Edit modal opened');
        })
        .catch(error => {
            console.error('Error loading user:', error);
            showAlert('Error loading user data: ' + error.message, 'danger');
        });
};

window.deleteUser = function(userId) {
    console.log('=== DELETE USER CLICKED ===');

    if (confirm('Are you sure you want to delete this user?')) {
        fetch(`/api/admin/users/${userId}`, {
            method: 'DELETE'
        })
            .then(response => {
                if (response.ok) {
                    showAlert('User deleted successfully!', 'success');
                    loadUsers();
                } else {
                    throw new Error('Failed to delete user');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showAlert('Error deleting user: ' + error.message, 'danger');
            });
    }
};

//--------------------------------------------------------------------------------------------------------------------------------
// Обработчики форм

function initializeAddUserForm() {
    const addForm = document.getElementById('addUserForm');
    console.log('Add form element:', addForm);

    if (!addForm) {
        console.error('❌ Add user form not found!');
        return;
    }

    addForm.addEventListener('submit', async function(e) {
        console.log('✅ Add form submit event triggered');
        e.preventDefault();
        e.stopPropagation();
        await handleAddUser(this);
    });

    console.log('✅ Add form handler initialized');
}

function initializeEditUserForm() {
    const editForm = document.getElementById('editUserForm');
    console.log('Edit form element:', editForm);

    if (!editForm) {
        console.error('❌ Edit user form not found!');
        return;
    }

    editForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('✅ Edit form submit event triggered');
        await handleEditUser(this);
    });

    console.log('✅ Edit form handler initialized');
}

async function handleAddUser(formElement) {
    console.log('=== ADD USER FORM SUBMITTED ===');

    const formData = new FormData(formElement);
    const userData = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        age: parseInt(formData.get('age')) || 0,
        email: formData.get('email'),
        password: formData.get('password'),
        roles: getSelectedRoles()
    };

    console.log('Form data:', userData);

    // Валидация
    if (!userData.firstName || !userData.lastName || !userData.email || !userData.password) {
        showAlert('Please fill all required fields', 'warning');
        return;
    }

    if (userData.roles.length === 0) {
        showAlert('Please select at least one role', 'warning');
        return;
    }

    try {
        console.log('Sending POST request to /api/admin/users');

        const response = await fetch('/api/admin/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        console.log('Response status:', response.status);

        if (response.ok) {
            const newUser = await response.json();
            console.log('User created successfully:', newUser);
            showAlert('User created successfully!', 'success');

            const modal = bootstrap.Modal.getInstance(document.getElementById('addUserModal'));
            if (modal) modal.hide();

            formElement.reset();
            loadUsers();
        } else {
            const errorText = await response.text();
            console.log('Error response:', errorText);
            let errorMessage = 'Error creating user';
            try {
                const errorJson = JSON.parse(errorText);
                errorMessage = errorJson.message || errorJson.error || errorText;
            } catch {
                errorMessage = errorText || 'Unknown error';
            }
            showAlert('Error creating user: ' + errorMessage, 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error creating user: ' + error.message, 'danger');
    }
}

async function handleEditUser(formElement) {
    console.log('=== EDIT USER FORM SUBMITTED ===');

    const userId = document.getElementById('editUserId').value;
    const formData = new FormData(formElement);

    const userData = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        age: parseInt(formData.get('age')) || 0,
        email: formData.get('email'),
        password: formData.get('password') || null,
        roles: getSelectedEditRoles()
    };

    console.log('User ID to update:', userId);
    console.log('Form data:', userData);

    // Валидация
    if (!userData.firstName || !userData.lastName || !userData.email) {
        showAlert('Please fill all required fields', 'warning');
        return;
    }

    if (userData.roles.length === 0) {
        showAlert('Please select at least one role', 'warning');
        return;
    }

    try {
        console.log('Sending PUT request to:', `/api/admin/users/${userId}`);

        const response = await fetch(`/api/admin/users/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        console.log('Response status:', response.status);

        if (response.ok) {
            const updatedUser = await response.json();
            console.log('User updated successfully:', updatedUser);
            showAlert('User updated successfully!', 'success');

            const modal = bootstrap.Modal.getInstance(document.getElementById('editUserModal'));
            if (modal) modal.hide();

            loadUsers();
        } else {
            const errorText = await response.text();
            console.log('Error response:', errorText);
            let errorMessage = 'Error updating user';
            try {
                const errorJson = JSON.parse(errorText);
                errorMessage = errorJson.message || errorJson.error || errorText;
            } catch {
                errorMessage = errorText || 'Unknown error';
            }
            showAlert('Error updating user: ' + errorMessage, 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error updating user: ' + error.message, 'danger');
    }
}