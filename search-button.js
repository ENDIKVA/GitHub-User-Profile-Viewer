const searchbutton = document.getElementById('main-button');
let profileContainer = document.getElementById('main-profile');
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
  ? `<h3 class="profile-name">${userData.name}</h3>
     <p class="profile-username">@${userData.login}</p>` 
  : `<h3 class="profile-name">@${userData.login}</h3>`;
const cardHTML = `
  <div class="profile-card">
    <div class="profile-avatardiv">
      <img src="${userData.avatar_url}" alt="${userData.login}" class="profile-avatar">
    </div>
    ${nameHTML}
    <p class="profile-bio">${userData.bio || 'Нет биографии'}</p>
    <p class="profile-followers">Подписчики: ${userData.followers}</p>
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