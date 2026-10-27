const searchbutton = document.getElementById('main-button');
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
} catch (error) {
    console.error('Ошибка при получении данных:', error.message);
  }
}
searchbutton.addEventListener('click', () => {
 let username = document.getElementById('usernameinput').value;
  if (username) {
    getGithubData(username);
  } else {
    console.error('Введите имя пользователя GitHub');
  }
});