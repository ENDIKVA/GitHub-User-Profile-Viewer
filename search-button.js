const searchbutton = document.getElementById('main-button');
let profileContainer = document.getElementById('main-profile');
   
function escapeHTML(value) {
  const element = document.createElement('div');
  element.textContent = value ?? '';
  return element.innerHTML;
}

function formatJoinedDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });
}

function formatCompactNumber(value) {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 0
  }).format(value || 0);
}

   async function getGithubData(username) {
  try {
    const [userResponse, reposResponse] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=10`)
    ]);
    if (!userResponse.ok) {
      throw new Error('Пользователь не найден');
    }
    const [userData, reposData] = await Promise.all([
      userResponse.json(),
      reposResponse.json()
    ]);
    console.log('Профиль:', userData); 
    console.log('Репозитории:', reposData); 
const nameHTML = userData.name 
  ? `<h3 class="profile-name">${escapeHTML(userData.name)}</h3>
     <p class="profile-username">@${escapeHTML(userData.login)}</p>` 
  : `<h3 class="profile-name">@${escapeHTML(userData.login)}</h3>`;
const website = userData.blog
  ? (userData.blog.startsWith('http') ? userData.blog : `https://${userData.blog}`)
  : '';
const locationHTML = userData.location
  ? `<div class="profile-detail">
       <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6-5.2 6-11a6 6 0 1 0-12 0c0 5.8 6 11 6 11Zm0-8.5A2.5 2.5 0 1 0 12 7a2.5 2.5 0 0 0 0 5.5Z"/></svg>
       <span>${escapeHTML(userData.location)}</span>
     </div>`
  : '';
const websiteHTML = website
  ? `<div class="profile-detail">
       <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 13.4a1.5 1.5 0 0 0 2.2 0l4.7-4.7a3.1 3.1 0 0 0-4.4-4.4l-2.3 2.3M13.4 10.6a1.5 1.5 0 0 0-2.2 0l-4.7 4.7a3.1 3.1 0 0 0 4.4 4.4l2.3-2.3"/></svg>
       <a href="${escapeHTML(website)}" target="_blank" rel="noopener noreferrer">${escapeHTML(userData.blog.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>
     </div>`
  : '';
const emailHTML = userData.email
  ? `<div class="profile-detail">
       <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3V5Zm2 2v.7l7 4.7 7-4.7V7l-7 4.7L5 7Z"/></svg>
       <a href="mailto:${escapeHTML(userData.email)}">${escapeHTML(userData.email)}</a>
     </div>`
  : '';
const joinedHTML = userData.created_at
  ? `<div class="profile-detail">
       <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h2v2h6V2h2v2h3v16H4V4h3V2Zm11 6H6v10h12V8ZM7 11h4v4H7v-4Z"/></svg>
       <span>Joined ${formatJoinedDate(userData.created_at)}</span>
     </div>`
  : '';
const bioHTML = `<p class="profile-bio">${escapeHTML(userData.bio?.trim() || 'Biography is not provided')}</p>`;
const cardHTML = `
  <div class="profile-card">
    <div class="profile-avatardiv">
      <img src="${escapeHTML(userData.avatar_url)}" alt="${escapeHTML(userData.login)}" class="profile-avatar">
    </div>
    ${nameHTML}
    ${bioHTML}
    <div class="profile-footer">
      <div class="profile-details">
        ${locationHTML}
        ${websiteHTML}
        ${emailHTML}
        ${joinedHTML}
      </div>
      <div class="profile-follow-stats">
        <span><strong>${formatCompactNumber(userData.followers)}</strong> Followers</span>
        <span><strong>${formatCompactNumber(userData.following)}</strong> Following</span>
      </div>
    </div>
  </div>
`;
profileContainer.innerHTML = cardHTML;
  } catch (error) {
    console.error('Ошибка при получении данных:', error.message);
  }
}
const usernameInput = document.getElementById('usernameinput');
function searchUsername() {
  const username = usernameInput.value.trim();
  if (username) {
    getGithubData(username);
  } else {
    
    console.error('Введите имя пользователя GitHub');
  }
}
searchbutton.addEventListener('click', searchUsername);
usernameInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    searchUsername();
  }
});