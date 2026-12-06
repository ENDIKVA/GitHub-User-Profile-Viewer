const searchButton = document.getElementById('main-button');
const searchForm = document.getElementById('search-form');
const profileContainer = document.getElementById('main-profile');
const mainContent = document.querySelector('.main-content');
const emptyStateMessage = document.getElementById('empty-state-message');
const usernameInput = document.getElementById('usernameinput');
const searchStatus = document.getElementById('search-status');
const countrepos = document.getElementById('countrepos');
const boxstars = document.getElementById('countstars');
const tabButtons = document.querySelectorAll('.info-button');
const infoBox = document.querySelector('.infoofbutton');
let currentUserData = null;
let currentReposData = [];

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

// Функция отрисовки табов
function renderTab(tabName) {
  if (!infoBox || !currentUserData) return;

  infoBox.innerHTML = ''; 

  if (tabName === 'overview') {
    const topRepos = currentReposData.slice(0, 3);
    if (topRepos.length === 0) {
      infoBox.innerHTML = '<p style="text-align: center; color: #888;">No recently updated repositories.</p>';
      return;
    }

    const html = topRepos.map(repo => `
      <div class="repo-card">
        <h4><a href="${repo.html_url}" target="_blank">${escapeHTML(repo.name)}</a></h4>
        <p>${escapeHTML(repo.description || 'No description provided')}</p>
        <div class="repo-meta">
          ${repo.language ? `<span class="lang-dot" data-lang="${repo.language}"></span> ${escapeHTML(repo.language)}` : ''}
          <span>⭐ ${repo.stargazers_count}</span>
          <span>🍴 ${repo.forks_count}</span>
        </div>
      </div>
    `).join('');
    infoBox.innerHTML = `<h3>Recently Updated</h3><div class="repo-list">${html}</div>`;

  } else if (tabName === 'repositories') {
    if (currentReposData.length === 0) {
      infoBox.innerHTML = '<p style="text-align: center; color: #888;">This user has no repositories.</p>';
      return;
    }
    const html = currentReposData.map(repo => `
      <div class="repo-card">
        <h4><a href="${repo.html_url}" target="_blank">${escapeHTML(repo.name)}</a></h4>
        <p>${escapeHTML(repo.description || 'No description')}</p>
        <div class="repo-meta">
          ${repo.language ? `<span class="lang-dot" data-lang="${repo.language}"></span> ${escapeHTML(repo.language)}` : ''}
          <span>⭐ ${repo.stargazers_count}</span>
        </div>
      </div>
    `).join('');
    infoBox.innerHTML = `<h3>All Repositories (${currentReposData.length})</h3><div class="repo-list">${html}</div>`;

  } else if (tabName === 'stars') {
    const starredRepos = [...currentReposData]
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 5);

    if (starredRepos.length === 0 || starredRepos[0].stargazers_count === 0) {
      infoBox.innerHTML = '<p style="text-align: center; color: #888;">No starred repositories yet.</p>';
      return;
    }
    const html = starredRepos.map(repo => `
      <div class="repo-card">
        <h4><a href="${repo.html_url}" target="_blank">${escapeHTML(repo.name)}</a></h4>
        <p>${escapeHTML(repo.description || 'No description')}</p>
        <div class="repo-meta">
          <span>⭐ ${repo.stargazers_count} stars</span>
        </div>
      </div>
    `).join('');
    infoBox.innerHTML = `<h3>Top Starred Repositories</h3><div class="repo-list">${html}</div>`;

  }    else if (tabName === 'follows') {
    infoBox.innerHTML = '<p style="text-align: center; color: #888; margin-top: 20px;">Загрузка связей...</p>';
    const fetchConnections = async () => {
      try {
        const [followersRes, followingRes] = await Promise.all([
          fetch(`https://api.github.com/users/${currentUserData.login}/followers?per_page=12`),
          fetch(`https://api.github.com/users/${currentUserData.login}/following?per_page=12`)
        ]);

        if (!followersRes.ok || !followingRes.ok) {
          throw new Error('Не удалось загрузить подписки');
        }

        const followers = await followersRes.json();

        const following = await followingRes.json();
        const renderUserGrid = (users, emptyMessage) => {
          if (!users || users.length === 0) {
            return `<p style="color: #888; font-style: italic;">${emptyMessage}</p>`;
          }
          return `
            <div class="user-grid">
              ${users.map(user => `
                <a href="${user.html_url}" target="_blank" class="user-card">
                  <img src="${user.avatar_url}" alt="${user.login}" class="user-avatar">
                  <span class="user-login">${escapeHTML(user.login)}</span>
                </a>
              `).join('')}
            </div>
          `;
        };

        infoBox.innerHTML = `
          <div class="follows-container">
            <div class="follows-section">
              <h3>Followers (${formatCompactNumber(currentUserData.followers)})</h3>
              ${renderUserGrid(followers, 'Пока нет фолловеров')}
            </div>
            <div class="follows-section">
              <h3>Following (${formatCompactNumber(currentUserData.following)})</h3>
              ${renderUserGrid(following, 'Ни на кого не подписан')}
            </div>
          </div>
        `;
      } catch (error) {
        infoBox.innerHTML = '<p style="text-align: center; color: #f85149; margin-top: 20px;">Ошибка загрузки (возможно, превышен лимит запросов API).</p>';
      }
    };

    fetchConnections();
  }
}
tabButtons.forEach(button => {
  button.addEventListener('click', (e) => {
    const tabName = e.target.id.replace('-button', '');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    renderTab(tabName);
  });
});
async function getGithubData(username) {
  if (searchButton) searchButton.disabled = true;
  if (searchStatus) searchStatus.textContent = 'Загрузка профиля...';
  if (mainContent?.classList.contains('is-empty')) {
    mainContent.classList.add('is-loading');
    if (emptyStateMessage) emptyStateMessage.textContent = 'Ищем профиль...';
  }

  try {
    const [userResponse, reposResponse] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`)
    ]);

    if (!userResponse.ok) {
      throw new Error(
        userResponse.status === 404
          ? 'Пользователь не найден'
          : 'Не удалось загрузить профиль GitHub'
      );
    }

    if (!reposResponse.ok) {
      throw new Error(
        reposResponse.status === 403
          ? 'Превышен лимит запросов GitHub API'
          : 'Не удалось загрузить репозитории пользователя'
      );
    }

    const [userData, reposData] = await Promise.all([
      userResponse.json(),
      reposResponse.json()
    ]);
    if (!Array.isArray(reposData)) {
      throw new Error('GitHub вернул некорректные данные репозиториев');
    }
    currentUserData = userData;
    currentReposData = reposData;
    const overviewBtn = document.getElementById('overview-button');
    if (overviewBtn) {
      tabButtons.forEach(btn => btn.classList.remove('active'));
      overviewBtn.classList.add('active');
    }
    renderTab('overview');
    const nameHTML = userData.name
      ? `<h2 class="profile-name">${escapeHTML(userData.name)}</h2>
         <p class="profile-username">@${escapeHTML(userData.login)}</p>`
      : `<h2 class="profile-name">@${escapeHTML(userData.login)}</h2>`;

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

    const repositoryCount = userData.public_repos ?? reposData.length;
    const reposHTML = repositoryCount > 0
      ? `<div class="profile-repos">
           <strong class="profile-repos-number">${formatCompactNumber(repositoryCount)}</strong>
           <p class="profile-repos-count">Repositories</p>
         </div>`
      : `<p class="profile-repos-count">This user does not have any repositories</p>`;

    const bioHTML = `<p class="profile-bio">${escapeHTML(userData.bio?.trim() || 'Biography is not provided')}</p>`;

    const totalStars = reposData.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const stars = `<div class="profile-stars">
      <strong class="profile-repos-number">${formatCompactNumber(totalStars)}</strong>
      <p class="profile-repos-count">${totalStars > 0 ? 'Stars' : 'No stars'}</p>
    </div>`;

    const profilesumm = document.getElementById('profilesumm');
    if (profilesumm) {
      const languageCounts = {};
      reposData.forEach(repo => {
        if (repo.language) {
          languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
        }
      });
      const sortedLanguages = Object.entries(languageCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4);

      if (sortedLanguages.length > 0) {
        const languagesHTML = sortedLanguages.map(([lang, count]) => {
          const totalWithLang = Object.values(languageCounts).reduce((a, b) => a + b, 0);
          const percent = Math.round((count / totalWithLang) * 100);
          return `
            <div class="lang-item">
              <span class="lang-name">${escapeHTML(lang)}</span>
              <span class="lang-percent">${percent}%</span>
            </div>
          `;
        }).join('');

        profilesumm.innerHTML = `
          <h3 class="summ-title">Most Used Languages</h3>
          <div class="lang-list">
            ${languagesHTML}
          </div>
        `;
      } else {
        profilesumm.innerHTML = `<p class="summ-empty">No language data</p>`;
      }
    }

    if (boxstars) boxstars.innerHTML = stars;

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

    if (mainContent) mainContent.classList.remove('is-empty', 'is-loading');
    if (countrepos) countrepos.innerHTML = reposHTML;
    if (profileContainer) profileContainer.innerHTML = cardHTML;
    if (searchStatus) searchStatus.textContent = `Профиль ${userData.login} загружен`;
    saveToHistory(userData.login);
    if (usernameInput) usernameInput.value = '';

  } catch (error) {
    console.error('Ошибка при получении данных:', error.message);
    if (profileContainer) profileContainer.innerHTML = '';
    if (infoBox) infoBox.innerHTML = ''; 
    if (searchStatus) searchStatus.textContent = error.message;
    if (mainContent?.classList.contains('is-empty')) {
      mainContent.classList.remove('is-loading');
      if (emptyStateMessage) emptyStateMessage.textContent = error.message;
    }
  } finally {
    if (searchButton) searchButton.disabled = false;
  }
}
function searchUsername() {
  const username = usernameInput.value.trim();
  if (!username) {
    if (searchStatus) searchStatus.textContent = 'Введите имя пользователя GitHub';
    usernameInput.focus();
    return;
  }

  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username)) {
    if (searchStatus) searchStatus.textContent = 'Введите корректное имя пользователя GitHub';
    usernameInput.focus();
    return;
  }
  getGithubData(username);
}
if (searchForm && usernameInput && profileContainer) {
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    searchUsername();
  });
}
const recentList = document.getElementById('recent-list');
const randomBtn = document.getElementById('random-user-btn');
const searchMenuBox = document.querySelector('.menu-box');

function getStoredHistory() {
  try {
    const history = JSON.parse(localStorage.getItem('githubHistory')) || [];
    return Array.isArray(history)
      ? history.filter(name => typeof name === 'string')
      : [];
  } catch (error) {
    localStorage.removeItem('githubHistory');
    return [];
  }
}

function saveToHistory(username) {
  let history = getStoredHistory();
  history = history.filter(name => name.toLowerCase() !== username.toLowerCase());
  history.unshift(username);
  history = history.slice(0, 5);
  try {
    localStorage.setItem('githubHistory', JSON.stringify(history));
  } catch (error) {
    console.error('Не удалось сохранить историю поиска:', error.message);
  }
  renderHistory();
}
function renderHistory() {
  if (!recentList) return;
  const history = getStoredHistory();
   if (history.length === 0) {
    recentList.innerHTML = '<li style="color: #888; font-size: 0.8rem;">No recent searches</li>';
    return;
  }
recentList.innerHTML = history.map(name => `
    <li class="recent-item" data-username="${name}">${escapeHTML(name)}</li>
  `).join('');
  document.querySelectorAll('.recent-item').forEach(item => {
    item.addEventListener('click', (e) => {
      const username = e.target.getAttribute('data-username');
      if (username) {
        usernameInput.value = username;
        searchUsername();
        if (searchMenuBox) searchMenuBox.classList.remove('is-active');
        const menuButton = document.querySelector('.menu-button');
        if (menuButton) menuButton.classList.remove('is-active');
      }
    });
  });
}
if (randomBtn) {
  randomBtn.addEventListener('click', () => {
    const famousDevs = ['torvalds', 'gaearon', 'sindresorhus', 'yyx990803', 'tj', 'addyosmani'];
    const randomUser = famousDevs[Math.floor(Math.random() * famousDevs.length)];
    usernameInput.value = randomUser;
    searchUsername();
    if (searchMenuBox) searchMenuBox.classList.remove('is-active');
    const menuButton = document.querySelector('.menu-button');
    if (menuButton) menuButton.classList.remove('is-active');
  });
}
renderHistory();
