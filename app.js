const apiUrl = 'https://jsonplaceholder.typicode.com/users';

const searchInput = document.getElementById('search');
const usersContainer = document.getElementById('users');
const messageEl = document.getElementById('message');
const countEl = document.getElementById('count');

let allUsers = [];

function setMessage(text, isError = false) {
	messageEl.textContent = text;
	messageEl.className = isError ? 'message error' : 'message';
}

function renderUsers(users) {
	usersContainer.innerHTML = '';
	if (!users || users.length === 0) {
		usersContainer.innerHTML = '<div class="no-results">No users found.</div>';
		countEl.textContent = '0';
		return;
	}

	const fragment = document.createDocumentFragment();
	users.forEach(user => {
		const card = document.createElement('article');
		card.className = 'user-card';
		card.innerHTML = `
			<h2 class="user-name">${escapeHtml(user.name)}</h2>
			<p class="user-username">@${escapeHtml(user.username)}</p>
			<p class="user-email">${escapeHtml(user.email)}</p>
			<p class="user-company">${escapeHtml(user.company?.name || '')}</p>
		`;
		fragment.appendChild(card);
	});

	usersContainer.appendChild(fragment);
	countEl.textContent = String(users.length);
}

function escapeHtml(str) {
	if (!str) return '';
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function filterUsers(query) {
	const q = String(query || '').trim().toLowerCase();
	if (!q) return allUsers.slice();
	return allUsers.filter(u => {
		return (u.name && u.name.toLowerCase().includes(q)) ||
			   (u.username && u.username.toLowerCase().includes(q)) ||
			   (u.email && u.email.toLowerCase().includes(q));
	});
}

function showLoading() {
	setMessage('Loading users...');
}

function hideMessage() {
	setMessage('');
}

async function loadUsers() {
	showLoading();
	try {
		const res = await fetch(apiUrl);
		if (!res.ok) throw new Error('Network response was not ok');
		const data = await res.json();

		allUsers = Array.isArray(data) ? data.slice(0, 10) : [];
		renderUsers(allUsers);
		hideMessage();
	} catch (err) {
		setMessage('Failed to load users. ' + (err.message || ''), true);
		renderUsers([]);
		console.error(err);
	}
}

function onSearchInput(e) {
	const q = e.target.value;
	const filtered = filterUsers(q);
	renderUsers(filtered);
}

searchInput.addEventListener('input', onSearchInput);

document.addEventListener('DOMContentLoaded', () => {
	loadUsers();
});
